---
title: "手写异步运行时：任务队列、优先级与任务窃取"
date: 2026-12-23 19:32:00
updated: 2026-12-23 19:32:00
categories:
  - "Rust 语言"
  - "异步编程"
tags:
  - "Rust"
  - "异步编程"
  - "运行时"
  - "任务调度"
  - "任务窃取"
description: "沿《Async Rust》第三章搭一个最小多队列运行时：async-task 把 Future 变成 Runnable，flume 队列交给工作线程，理解唤醒、重调度、优先级与任务窃取。"
permalink: "rust/async/03-build-runtime-queues.html"
mathjax: false
order: 3
toc: true
section_group: "async"
series_key: "async-rust-ch01-03"
series_order: 3
series_title: "Async Rust · 异步编程"
series_hub: "/rust/"
series_hub_cta: "回到异步编程板块"
series_category: "异步编程"
series_nav_label: "ASYNC RUST · 异步编程"
series_route_anchor: "#async-programming"
series_start_cta: "回到异步编程板块"
series_finish_href: "/rust/#async-programming"
series_finish_cta: "回到异步编程板块，把三章连成一张图"
series_source: "原书第 3 章 · pp. 49–69"
---

> **阅读坐标**
>
> 对应 *Async Rust* 第 3 章 “Building Our Own Async Queues”，原书 pp. 49–69。作者只引入 `async-task`、`futures-lite` 和 `flume` 三个依赖，从单队列一路搭到多队列、任务窃取、运行时配置和后台任务。本文按“对象 → 单队列 → 多队列 → 工程边界”重组，代码保留教学主线，并标出原书实现中不宜直接照搬的部分。

前两章已经回答了“Future 怎样被 poll、怎样被唤醒”。还差最后一环：**被唤醒的 Runnable 放在哪里，由哪个线程取走？** 第 3 章不再调用 Tokio 的高层 API，而是自己写队列和 worker，把运行时拆开来看。

## 先认清三个对象：Future、Task、Runnable

`async-task` 把“一个异步计算”拆成三个角色：

| 对象 | 角色 | 关键行为 |
| --- | --- | --- |
| `Future` | 状态机本身 | 保存局部变量与执行进度，由 `poll` 推进 |
| `Task<T>` | 结果句柄 | 可以 `.await` 或 `block_on` 取回 `T`；在 `async-task` 中丢弃它会取消任务 |
| `Runnable` | 一次执行许可 | 调用 `run()` 会把 Future poll 一次；之后它要么完成，要么在再次被唤醒时由调度器重新生成 |

`async_task::spawn(future, schedule)` 返回 `(Runnable, Task<T>)`。`schedule` 是一个闭包：运行时需要重新调度任务时，把新的 `Runnable` 交给它。最关键的循环是：

1. `spawn` 后调用 `runnable.schedule()`，把初始 `Runnable` 放进队列。
2. worker 从队列取出 `Runnable`，调用 `run()`，也就是 poll 一次 Future。
3. 如果 Future 返回 `Pending` 并登记了 Waker，`run()` 返回后 `Runnable` 就消失了；此时任务不在任何队列里。
4. 将来事件源调用 Waker，`async-task` 通过 `schedule` 闭包把新的 `Runnable` 送回队列。
5. worker 再次取出并 poll，直到 Future 返回 `Ready`，结果写入任务状态，等待 `Task` 句柄取走。

如果 Future 在 `run()` 执行期间就被唤醒，`async-task` 会在本次 `run()` 结束时重新调度它，而不是丢掉这次唤醒。这正是 Waker 与队列之间必须配合好的地方。

<figure class="reading-figure">
  <img src="/images/rust/ch03-runtime-queues.svg" alt="最小异步运行时的数据流：spawn 创建 Runnable 和 Task，Runnable 经调度闭包进入高优先级或低优先级队列，由工作线程取出并 poll；Pending 时通过 Waker 重新入队，Ready 时结果交给 Task 句柄。" width="900" height="500">
  <figcaption><span>图 3</span>Future 负责“算到哪一步”，Runnable 负责“现在允许 poll 一次”，队列负责“等哪个 worker 来取”，Task 负责“把最终结果交回调用方”。</figcaption>
</figure>

## 单队列：把 Waker 接到队列上

原书使用的依赖版本如下；如果今天复现，也可以选用兼容的新版本，但应先核对 API 是否变化。

<p class="code-caption">Cargo.toml · 第 3 章的最小依赖</p>

```toml
[dependencies]
async-task = "4.4.0"
futures-lite = "1.12.0"
flume = "0.10.14"
```

`flume` 提供多生产者、多消费者的通道，而且 `Receiver` 可以克隆，适合让多个 worker 从同一队列取任务。下面是一个去掉 panic 包装的单队列版本：

<p class="code-caption">单队列运行时：spawn、schedule 与 worker</p>

```rust
use std::future::Future;
use std::sync::LazyLock;
use async_task::{Runnable, Task};

static QUEUE: LazyLock<flume::Sender<Runnable>> = LazyLock::new(|| {
    let (tx, rx) = flume::unbounded::<Runnable>();
    std::thread::spawn(move || {
        while let Ok(runnable) = rx.recv() {
            runnable.run();
        }
    });
    tx
});

fn spawn_task<F, T>(future: F) -> Task<T>
where
    F: Future<Output = T> + Send + 'static,
    T: Send + 'static,
{
    let schedule = |runnable| {
        let _ = QUEUE.send(runnable);
    };
    let (runnable, task) = async_task::spawn(future, schedule);
    runnable.schedule();
    task
}
```

这段代码短，但每一行都有含义：

- `static QUEUE` 让队列活到程序结束。`LazyLock` 只在第一次访问时创建通道并启动 worker；之后每次 `spawn_task` 都复用同一个发送端。
- `schedule` 闭包把 `Runnable` 发进队列。初始调度由 `runnable.schedule()` 触发；之后的调度由 Waker 触发。如果忘了初始的 `schedule()`，任务永远不会被 poll。
- `rx.recv()` 是阻塞调用，但 worker 本来就是专用 OS 线程，所以这里阻塞是合理的。它等的是“有没有任务可做”，不是在一个 Future 内部阻塞。
- `F: Send + 'static` 和 `T: Send + 'static` 让 Future 及其输出可以跨线程传递。`async move` 常用来把外部变量所有权移进 Future，从而满足 `'static`。
- 这里省略了 `catch_unwind`。原书用 `catch_unwind(|| runnable.run())` 防止某个 Future panic 直接杀死 worker；生产实现还要考虑 panic 后的任务状态、日志和恢复策略。

调用方拿到 `Task<T>` 后，可以用 `futures_lite::future::block_on(task)` 等结果。`block_on` 阻塞的是调用线程，任务本身仍由队列里的 worker 推进。

## 教学里的 sleep，不是生产里的 sleep

原书为了让调度过程肉眼可见，在 `CounterFuture::poll` 和 `async_fn` 里用了 `std::thread::sleep`。这会让 worker 真正睡住，其他任务只能等它返回；它适合演示“一个任务占住 worker 会怎样”，不适合作为异步等待的写法。

作者随后写了一个 `AsyncSleep`：每次 poll 检查 `Instant::elapsed()`，时间没到就调用 `wake_by_ref()` 再返回 `Pending`。这避免了阻塞 worker，却变成了**忙轮询**：任务立刻又被排回队列，CPU 被反复消耗。真实运行时的定时器驱动会记录截止时间，在合适的时刻才调用 Waker，而不是让任务自己不停看表。读这一章时要分清：**教学用的阻塞 sleep 和自唤醒 sleep 都在暴露机制，不是效率模板。**

## 多 worker 与多队列：优先级首先是“路由”

### 增加 worker

`flume` 的 `Receiver` 可以克隆。把同一个接收端克隆给多个线程，它们会竞争地从同一队列取 `Runnable`：

```rust
for _ in 0..worker_count {
    let receiver = rx.clone();
    std::thread::spawn(move || {
        while let Ok(runnable) = receiver.recv() {
            runnable.run();
        }
    });
}
```

这样 CPU 密集任务可以分散到多个 worker 上并行执行，但也会带来新问题：如果这些任务长时间不让出，worker 都被占满，新来的 I/O 任务就没人处理。原书提醒“async 不是不能做计算，而是要看放在哪里”；工程上更常见的做法是把重计算交给 `spawn_blocking`、Rayon 或独立线程池，让 async worker 专注等待型任务。

### 高、低优先级队列

原书先定义 `FutureType { High, Low }`，并尝试给 Future 加一个 `FutureOrderLabel` trait 来返回优先级。后来发现这样无法方便地接收普通 `async` 块和 `async fn`，于是重构为显式传参：

```rust
#[derive(Clone, Copy)]
enum Priority {
    High,
    Low,
}

fn spawn_task<F, T>(future: F, priority: Priority) -> Task<T>
where
    F: Future<Output = T> + Send + 'static,
    T: Send + 'static,
{
    let schedule = move |runnable| match priority {
        Priority::High => {
            let _ = HIGH_QUEUE.send(runnable);
        }
        Priority::Low => {
            let _ = LOW_QUEUE.send(runnable);
        }
    };
    let (runnable, task) = async_task::spawn(future, schedule);
    runnable.schedule();
    task
}
```

这里省略了两个 `LazyLock<flume::Sender<Runnable>>` 的定义。高优先级队列可以配两个 worker，低优先级队列配一个；`schedule` 闭包根据 `priority` 选择发送端。原书随后用宏包了一层，让默认走低优先级：

```rust
macro_rules! spawn_task {
    ($future:expr) => {
        spawn_task($future, Priority::Low)
    };
    ($future:expr, $priority:expr) => {
        spawn_task($future, $priority)
    };
}
```

要特别注意“优先级”在这里的准确含义：**它只决定任务进入哪条队列，不提供抢占式优先级调度。** 已经在运行的低优先级任务不会被高优先级任务打断；高优先级队列的 worker 空闲时，如果没有任务窃取，它们也不会自动去帮低优先级队列。高优先级任务大量涌入时，低优先级队列还可能长期得不到执行。

## 任务窃取：空闲 worker 去别的队列找活

原书让高、低队列的 worker 都持有两条队列的接收端。每个 worker 的循环是：

1. 先 `try_recv()` 自己的队列；
2. 自己队列为空，再 `try_recv()` 另一条队列；
3. 两条都空，就 `thread::sleep(100ms)` 后重试。

这样低优先级队列空闲时，其 worker 可以偷高优先级队列的任务；反过来也一样。它提高了 worker 利用率，但引入了几个必须知道的取舍：

- **优先级被弱化**：低优先级 worker 可能正在执行偷来的高优先级任务；高优先级 worker 也可能在忙低优先级任务时，错过刚到达的高优先级工作。任务一旦开始执行，不会因为原队列来了更紧急的任务而被抢占或迁移。
- **窃取有延迟**：`try_recv` 加 100 ms sleep 是轮询式实现，空闲时既会周期性醒来，又可能让任务多等最多约 100 ms。生产运行时通常用线程 park/unpark、条件变量或事件通知来降低空转与延迟。
- **队列是无界的**：`flume::unbounded` 不会对生产者施加背压，任务生产速度长期高于消费速度时会持续占用内存。真实服务需要限制并发、设置队列容量或直接拒绝过载请求。
- **懒初始化会改变行为**：`LazyLock` 只有在第一次访问队列时才启动对应 worker。如果程序从未向高优先级队列发送任务，高优先级 worker 根本不存在，也就不会去偷低优先级任务。原书的 `Runtime::run()` 会向两条队列各发送一个空任务，强制把它们初始化。

原书还提醒了一个具体场景：如果高优先级队列放的是 CPU 密集任务，低优先级队列放的是网络 I/O，那么让低优先级 worker 偷高优先级任务，可能把负责网络响应的线程也拖进长计算。任务窃取不是“越多越好”的免费优化，它需要和任务类型、隔离目标一起设计。

## Runtime 配置、join 宏与后台任务

原书用一个简单的 `Runtime` 结构保存 `high_num` 和 `low_num`，提供 `with_high_num`、`with_low_num` 这样的 builder 方法。`run()` 把 worker 数量写进环境变量，再向两条队列各发送空任务来触发 `LazyLock` 初始化。默认值用 `available_parallelism()` 减 2 得到高优先级 worker 数，低优先级为 1。

这个设计适合教学，但离可复用运行时还有距离：

- 队列是进程级 `static`，worker 数量通过 `HIGH_NUM`、`LOW_NUM` 环境变量读取；同一进程里想创建两个配置不同的运行时就会互相干扰。Rust 2024 中多线程环境下修改环境变量还需要 `unsafe`，更说明它不是理想的配置接口。
- `num_cores - 2` 在可用并行度小于 2 时会下溢；工程代码至少要用饱和减法并保证每个队列至少有一个 worker。
- 没有关闭协议、worker join、任务超时、指标、背压或优雅停机。进程退出时所有线程一起结束，正在执行的任务没有收尾机会。

原书还写了两个宏。`join!` 依次对每个 `Task` 调用 `future::block_on`，把结果放进 `Vec<T>`：

```rust
macro_rules! join {
    ($($task:expr),*) => {{
        let mut results = Vec::new();
        $(
            results.push(future::block_on($task));
        )*
        results
    }};
}
```

它**不是**一个并发 join 原语：任务早已被 worker 并发推进，这个宏只是按参数顺序阻塞等待结果。它要求所有任务输出同一种类型，且等待第一个任务时会挡住后面任务的结果收集。`try_join!` 则用 `catch_unwind` 包住 `block_on`，返回 `Vec<Result<T, Box<dyn Any + Send>>>`；这里的 `Result` 捕获的是 panic，不是 Future 返回的业务错误，名字容易让人误解。

最后是“后台进程”。原书的 `BackgroundProcess` 是一个永远返回 `Pending` 并自唤醒的 Future，用阻塞 sleep 模拟周期工作。它其实是**后台任务**，不是操作系统进程。`spawn_task!(BackgroundProcess).detach()` 会丢弃 `Task` 句柄但让任务继续运行；如果保留 `Task` 又把它 drop 掉，`async-task` 会取消任务。`detach` 适合确实不需要结果、也不需要优雅停止的守护任务；真实服务应提供取消信号和关闭等待。

## 工程边界：哪些能学，哪些别照搬

这一章最有价值的不是“以后都自己写运行时”，而是把平时被 Tokio 隐藏的调度链条摆到桌面上：

- Future 是状态机，Runnable 是一次 poll 的许可，Waker 是把许可重新送回队列的按钮。
- 队列和 worker 的数量决定并行度与隔离；优先级只是路由，不是抢占。
- 任务窃取能提高利用率，也会打破优先级边界、增加延迟与复杂度。
- 无界队列、阻塞 sleep、全局静态配置、缺少关闭协议，都是教学实现与生产运行时之间的差距。

原书认为 `async-task` 加 `flume` 这组基础组件本身可以用于生产；这和“本章这个完整运行时已经达到生产标准”是两回事。真实项目通常应优先使用 Tokio 等成熟运行时，再根据业务需要调整 worker 数、阻塞池、队列上限和关闭流程。理解这些内部机制之后，再看 Tokio 的配置项，就不再只是背参数。

## 三章连成一张图

1. **第 1 章：先判断瓶颈。** 异步适合 I/O 等待，不负责让 CPU 计算凭空并行；线程、进程、任务各有边界。
2. **第 2 章：理解单个任务。** Future 惰性、`poll` 推进、`Pending` 登记 Waker、`Pin` 固定地址、共享状态要选对锁、取消不是回滚。
3. **第 3 章：理解任务如何流动。** `spawn` 产生 Runnable 与 Task，`schedule` 把 Runnable 放进队列，worker 取出并 poll；`Pending` 后靠 Waker 重新入队，`Ready` 后结果回到 Task 句柄。

下次在代码里写下 `.await` 时，可以想象那条看不见的链路：**状态机停在某个挂起点，Waker 被交给事件源，任务从队列里暂时消失；事件到来，它又被放回队列，由某个 worker 接着 poll。** 这就是 Rust 异步运行时最小、也最核心的循环。

> **回到专栏**：[Rust 语言 · 异步编程板块](/rust/#async-programming)

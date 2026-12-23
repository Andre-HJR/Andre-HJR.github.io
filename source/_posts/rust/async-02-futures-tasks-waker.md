---
title: "Future、Pin 与 Waker：拆开 Rust 的 async/await"
date: 2026-12-23 19:22:00
updated: 2026-12-23 19:22:00
categories:
  - "Rust 语言"
  - "异步编程"
tags:
  - "Rust"
  - "异步编程"
  - "Future"
  - "Waker"
  - "Pin"
description: "从《Async Rust》第二章提炼 Future 的 poll 协议：任务、Pin、Context 与 Waker、共享状态和取消安全，并用可运行的最小例子把机制串起来。"
permalink: "rust/async/02-futures-tasks-waker.html"
mathjax: false
order: 2
toc: true
section_group: "async"
series_key: "async-rust-ch01-03"
series_order: 2
series_title: "Async Rust · 异步编程"
series_hub: "/rust/"
series_hub_cta: "回到异步编程板块"
series_category: "异步编程"
series_nav_label: "ASYNC RUST · 异步编程"
series_route_anchor: "#async-programming"
series_start_cta: "回到异步编程板块"
series_finish_href: "/rust/#async-programming"
series_finish_cta: "回到异步编程板块，把三章连成一张图"
series_source: "原书第 2 章 · pp. 23–48"
---

> **阅读坐标**
>
> 对应 *Async Rust* 第 2 章 “Basic Async Rust”，原书 pp. 23–48。原书先讲任务与早餐示例，再拆 Future、Pin、Context、Waker、共享数据和取消安全，最后用一个异步审计日志收束。下面保留这条主线，并把教学代码中容易误用的地方单独标出来。

`async fn` 看起来像“会自动在后台跑的函数”，其实恰恰相反：调用它只会得到一个**惰性的 Future**。真正推动它前进的是运行时的一次次 `poll`。理解这一对“生产者—消费者”关系，就理解了 Rust 异步的地基。

## Task 与 Future：一个是调度单位，一个是计算状态机

原书用做早餐来区分“目标”和“步骤”：做咖啡、烤吐司是两个目标，烧水、放面包、倒牛奶是可以交错推进的步骤。映射到 Rust：

- **Future** 是一段可能尚未完成的计算。它实现了 `Future` trait，可以被轮询，最终产出 `Output`。`async fn` 调用后返回的就是 Future；`async {}` 块也是 Future；Future 还可以组合出更复杂的 Future。
- **Task** 是运行时管理的顶层工作单元。运行时把 Future 和调度所需的状态包成任务，放进队列，由 worker 轮询到完成。`tokio::spawn` 返回的 `JoinHandle` 是等待任务结果的句柄。

一个常见混淆是 `tokio::join!` 与 `tokio::spawn`：

| 写法 | 做了什么 | 是否创建新任务 |
| --- | --- | --- |
| `tokio::join!(a, b)` | 把多个 Future 组合成一个复合 Future，在**当前任务**里交替轮询 | 否 |
| `tokio::spawn(future)` | 把 Future 交给运行时，成为一个可独立调度的任务 | 是 |

原书早餐示例中，`prep_coffee_mug()` 一开始就用 `std::thread::sleep` 阻塞了 3 秒，且中间没有 `.await`。`join!` 先轮询它时，整个 worker 就被卡住，后面的咖啡和吐司 Future 根本没机会开始。作者在它开头加了一个 `tokio::time::sleep(100ms).await`，执行线程终于能在等待点切换去启动水壶和烤面包机，总时间随之下降。

这个例子真正说明的是**协作式调度**：Future 只有在 `.await` 返回 `Pending` 时才会让出 worker；一个不让出的 Future 会拖住同一 worker 上的其他任务。原书为了放大现象用了阻塞 sleep，所以不必纠结 24 秒、18 秒这些绝对数字，更不要把 `std::thread::sleep` 当成 async 里的等待方式。

> **💡 提示**
>
> 取消语义也由运行时决定。Tokio 中丢弃 `JoinHandle` 默认只是解除等待，任务仍在后台运行；要取消需调用 `abort()`。原书第 3 章使用的 `async-task::Task` 则是丢弃句柄即取消。读异步代码时，先确认“句柄”和“任务”的所有权规则。

## Future 的协议：poll、Ready 与 Pending

标准库里的 `Future` 可以简化理解为：

```rust
pub trait Future {
    type Output;

    fn poll(
        self: Pin<&mut Self>,
        cx: &mut Context<'_>,
    ) -> Poll<Self::Output>;
}
```

`Poll<T>` 只有两种结果：`Poll::Ready(T)` 表示完成，`Poll::Pending` 表示“现在还不能完成，但我会负责安排下一次唤醒”。`poll` 本身是普通同步函数，不是 `async fn`；否则就会出现“轮询一个 Future 需要先轮询另一个 Future”的循环依赖。

下面是一个只用于观察协议的手写 Future：

<p class="code-caption">CountToFive：一个会主动要求再次轮询的 Future</p>

```rust
use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

struct CountToFive {
    count: u32,
}

impl Future for CountToFive {
    type Output = u32;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        self.count += 1;
        if self.count == 5 {
            Poll::Ready(self.count)
        } else {
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}
```

把它交给 Tokio 任务，例如 `tokio::spawn(async { CountToFive { count: 0 }.await })`，它会从 1 数到 5。这里每次 `Pending` 前都调用了 `wake_by_ref`，所以运行时马上又会把它排回队列——这实际上是在**忙轮询**，只适合教学。真实定时器或网络 Future 会把 Waker 注册到定时器驱动或 I/O 事件源，等条件就绪后才唤醒任务。

这个协议有四条硬约束：

1. **惰性**：创建 Future 不执行函数体。第一次 `poll` 通常发生在 `.await` 或运行时调度它时。
2. **非阻塞**：`poll` 应快速返回，不能在内部长时间睡眠或做重计算，否则 worker 无法推进其他任务。
3. **必须登记唤醒**：返回 `Pending` 前要确保某个事件源持有 Waker，并会在将来调用它。每次 `poll` 都应更新 Waker，因为运行时可能更换唤醒句柄；漏掉这一步就会“永久挂起”。
4. **Ready 即结束**：返回 `Ready` 后不应再被轮询。`Waker` 唤醒的是**任务**，不是某一个 Future；任务被重新调度后，运行时再次 `poll` 它的顶层 Future，由状态机继续推进。

<figure class="reading-figure">
  <img src="/images/rust/ch02-future-waker-cycle.svg" alt="Future 的轮询与唤醒循环：worker 调用 poll，Future 执行到等待点并登记 Waker 后返回 Pending；外部事件调用 wake 将任务重新入队，worker 再次 poll；最终返回 Ready 并结束。" width="900" height="470">
  <figcaption><span>图 2</span>一次 Pending 不是“线程在等”，而是“Future 把 Waker 交给事件源后返回”。从 Pending 到下一次 poll，中间靠的是 wake 与重新入队。</figcaption>
</figure>

## Pin：Future 被轮询后，地址就不能随便搬

编译器会把 `async` 块改写成状态机。某个局部变量如果在 `.await` 之后还要使用，就必须跨挂起点保存在 Future 里；如果还创建了指向它的引用，这个 Future 就可能变成**自引用**：状态机里的引用指向同一状态机里的字段。

一旦第一次 `poll` 建立了这种内部指针，再把 Future 整体移动到新地址，旧指针就会悬空。`Pin<&mut T>` 是 Rust 给出的承诺：对于 `!Unpin` 的 `T`，在 Pin 之后不能安全地把它移走。`Unpin` 是一个自动 trait，表示“即使被 Pin 也可以安全移动”；`u32`、`String` 和上面的 `CountToFive` 都是 `Unpin`，所以手写 poll 时可以直接通过 `Pin<&mut Self>` 修改字段。

需要分清两个容易混淆的关键词：

- `async move` 讲的是**所有权捕获**：把外部变量移动进 Future，以满足 `'static` 等生命周期要求。它不等于把 Future 固定在内存里。
- `Pin` 讲的是**地址稳定**：Future 被轮询后，不能再随意移动。普通 `async/await` 代码由编译器和运行时处理 Pin；手写 `!Unpin` Future 时，可以用 `Box::pin(future)` 或 `tokio::pin!` 固定它。

> **⚠️ 注意**
>
> 原书构造了一个带裸指针的自引用结构，再移动它来演示未定义行为。那是解释“为什么需要 Pin”的反例，不是可模仿的写法。应用代码应优先使用 `Box::pin`、`tokio::pin!` 和安全的组合器，把 `unsafe` 留给确实需要手写底层 Future 的库作者。

## Context 与 Waker：从外部事件把任务叫醒

`Context` 目前最核心的职责就是提供 Waker。原书用一个 `Arc<Mutex<State>>` 在 Future 与外部触发者之间共享数据和 Waker，再用 `mpsc` 通道触发写入。下面去掉多余的触发通道，保留同一个协议，并把“取走 Waker 后再唤醒”写得更直接：

<p class="code-caption">ExternalFuture：由另一个执行流投递数据并唤醒</p>

```rust
use std::future::Future;
use std::pin::Pin;
use std::sync::{Arc, Mutex};
use std::task::{Context, Poll, Waker};

struct SharedState {
    data: Option<String>,
    waker: Option<Waker>,
}

struct ExternalFuture {
    state: Arc<Mutex<SharedState>>,
}

impl Future for ExternalFuture {
    type Output = String;

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        let mut state = self.state.lock().unwrap();
        if let Some(data) = state.data.take() {
            return Poll::Ready(data);
        }
        state.waker = Some(cx.waker().clone());
        Poll::Pending
    }
}

fn deliver(state: &Arc<Mutex<SharedState>>, data: String) {
    let waker = {
        let mut state = state.lock().unwrap();
        state.data = Some(data);
        state.waker.take()
    };
    if let Some(waker) = waker {
        waker.wake();
    }
}
```

使用时，先创建共享状态和 Future，把它 spawn 成任务；稍后由任意线程调用 `deliver`：

```rust
let state = Arc::new(Mutex::new(SharedState {
    data: None,
    waker: None,
}));
let future = ExternalFuture {
    state: Arc::clone(&state),
};
let handle = tokio::spawn(async move { future.await });

deliver(&state, "Hello from the outside".to_string());
assert_eq!(handle.await.unwrap(), "Hello from the outside");
```

这段代码有几个值得注意的细节：

- 第一次 `poll` 没看到数据，于是把当前 Waker 克隆进共享状态并返回 `Pending`。此后运行时不会主动轮询它，直到有人调用 `wake`。
- `deliver` 在锁内写入数据并取走 Waker，**释放锁之后**才调用 `wake`。若持锁唤醒，而运行时立即在另一个线程重入 `poll`，就可能造成不必要的锁等待甚至死锁。
- 如果数据先到、任务后 poll，`poll` 会直接看到 `data` 并返回 `Ready`，不需要 Waker；如果任务先 poll、数据后到，就由 Waker 负责重新入队。两种顺序都正确。
- 原书在触发任务里用 `loop` 反复检查 Waker，是因为它把“写入数据”和“等待 Waker 被登记”拆成了两个动作；在互斥锁保护下，上面的写法已经消除了这个竞态窗口。

## 在 Future 之间共享数据：优先用 async 感知的锁

原书的手写 `CounterFuture` 用 `std::sync::Mutex::try_lock()` 尝试获取共享计数器：拿不到锁就调用 `wake_by_ref()` 并返回 `Pending`，下一次 poll 再试。它想说明的是：`poll` 不能 `.await`，所以不能在 poll 里等待 Tokio 的异步锁；同时也不能用阻塞的 `lock()` 把 worker 卡住。

这个模式适合展示“Pending 可以由锁竞争产生”，但**不适合作为通用实现**：它本质上是忙轮询，锁竞争激烈时会白白消耗 CPU。日常代码应当直接写 `async fn`，用 `tokio::sync::Mutex` 在 `.await` 上等待：

```rust
use std::sync::Arc;
use tokio::sync::Mutex;

#[derive(Default)]
struct Counter {
    value: i32,
}

async fn add(shared: Arc<Mutex<Counter>>, delta: i32) {
    let mut counter = shared.lock().await;
    counter.value += delta;
}
```

选择锁时记住两条边界：

- `std::sync::Mutex` 适合只包住很短的同步临界区。不要把它跨 `.await` 持有；在需要 `Send` 的任务里，编译器通常会拒绝，但不要依赖它替你发现所有设计问题。
- `tokio::sync::Mutex` 的 guard 可以跨 `.await`，但临界区越长，其他任务等待越久。简单计数优先考虑原子类型；需要传递所有权或解耦生产消费时，通道往往比共享内存更清晰。

## 取消安全：Future 被丢弃时，世界不会自动回滚

`tokio::time::timeout` 是原书用来介绍取消的例子：它轮询内部 Future，如果超过时限仍未完成，就返回超时错误并**丢弃内部 Future**。Rust 的取消通常是 drop：Future 连同其中保存的局部变量一起销毁，锁 guard、文件句柄等 RAII 资源会释放，但已经发生的外部副作用不会撤销。

<p class="code-caption">超时会丢弃尚未完成的 slow_task</p>

```rust
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn slow_task() -> &'static str {
    sleep(Duration::from_secs(10)).await;
    "Slow Task Completed"
}

#[tokio::main]
async fn main() {
    match timeout(Duration::from_secs(3), slow_task()).await {
        Ok(value) => println!("{value}"),
        Err(_) => println!("Task timed out"),
    }
}
```

`tokio::time::sleep` 被丢弃时不会留下需要清理的副作用，所以这里可以放心超时。但原书“大多数操作默认是 cancel-safe”的说法过于乐观：**取消安全是具体 Future 或方法的性质，不是 Rust 类型系统自动保证的**。多步读取、部分写入、事务提交、外部 API 调用都可能已经产生不可回滚的结果。使用 `timeout`、`select!` 或 `abort()` 前，应查对应 API 的 cancel safety 文档，并让关键操作具备幂等性或明确的补偿逻辑。

## 审计日志案例：把机制用对，而不是照抄轮询

原书最后把本章概念放进一个异步审计日志：多个任务通过 `Arc<Mutex<File>>` 共享文件句柄，手写 `AsyncWriteFuture` 在 `poll` 里 `try_lock`，拿到锁就 `write_all` 并返回 `Ready`，拿不到就自唤醒返回 `Pending`；主函数用 `join_all` 等待十二个写任务。最终日志顺序与原数组顺序不同，说明并发完成顺序不可预测。

这个案例适合用来检验你是否理解了 Future、Waker、共享状态和 `join_all`，但它的工程边界也很明显：

| 教学实现 | 实际影响 | 更稳妥的工程做法 |
| --- | --- | --- |
| 在 `poll` 里做同步文件写入 | 阻塞 worker；文件慢时拖累其他任务 | 用单写者任务 + 通道，或把阻塞写交给 `spawn_blocking` |
| `try_lock` 失败就自唤醒 | 忙轮询，竞争激烈时浪费 CPU | 用 `tokio::sync::Mutex` 的 `.await`，或彻底避免共享文件句柄 |
| 多个任务竞争同一把锁 | 写入顺序不确定，`join_all` 不会帮你排序 | 单写者按队列顺序消费；需要业务顺序时再加序号 |
| 超时/取消直接丢弃 Future | 可能留下部分写入或重复副作用 | 检查取消安全，设计幂等写入与恢复策略 |

如果目标是“按接收顺序追加日志”，更自然的抽象是让一个任务独占文件，其他任务通过 `tokio::sync::mpsc` 把日志行发给它。通道提供背压，单写者把并发写变成顺序写；如果顺序必须跨生产者严格一致，再在消息里带业务序号。并发不等于无序，但**顺序必须由设计显式保证**。

## 把第 2 章压缩成一张检查表

- 调用 `async fn` 只得到 Future；`poll` 才推进状态机，`Ready` 产出结果，`Pending` 必须安排唤醒。
- `join!` 在同一个任务里组合 Future；`spawn` 才创建由运行时独立调度的任务。
- Future 被轮询后可能需要固定地址，`Pin` 负责这件事；`async move` 只负责所有权移动。
- Waker 属于任务，事件源通过它把任务重新入队；每次 `poll` 都要登记当前 Waker。
- 共享状态优先用 async 感知的同步原语；取消是 drop，不是事务回滚，取消安全要逐项确认。

到这里，我们知道了单个任务如何被 poll、挂起和唤醒。但任务究竟被放在哪里？谁决定哪个 worker 去 poll 它？下一篇就沿着原书第 3 章，用 `async-task` 和 `flume` 亲手搭一个带优先级队列与任务窃取的最小运行时。

> **下一篇**：[手写异步运行时：任务队列、优先级与任务窃取](/rust/async/03-build-runtime-queues.html)

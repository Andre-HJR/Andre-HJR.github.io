---
title: "异步不是更快的线程：从进程、线程到 I/O 并发"
date: 2026-12-23 19:12:00
updated: 2026-12-23 19:12:00
categories:
  - "Rust 语言"
  - "异步编程"
tags:
  - "Rust"
  - "异步编程"
  - "并发"
  - "线程"
description: "从《Async Rust》第一章出发，分清进程、线程与异步任务的边界：为什么 I/O 等待适合 async，单线程怎样同时等待多个网络请求，以及文件监听示例背后的取舍。"
permalink: "rust/async/01-why-async.html"
mathjax: false
order: 1
toc: true
section_group: "async"
series_key: "async-rust-ch01-03"
series_order: 1
series_title: "Async Rust · 异步编程"
series_hub: "/rust/"
series_hub_cta: "回到异步编程板块"
series_category: "异步编程"
series_nav_label: "ASYNC RUST · 异步编程"
series_route_anchor: "#async-programming"
series_start_cta: "回到异步编程板块"
series_finish_href: "/rust/#async-programming"
series_finish_cta: "回到异步编程板块，把三章连成一张图"
series_source: "原书第 1 章 · pp. 1–22"
---

> **阅读坐标**
>
> 对应 Maxwell Flitton 与 Caroline Morton 的 *Async Rust: Unleashing the Power of Fearless Concurrency*（O’Reilly，2024）第 1 章 “Introduction to Async”，原书 pp. 1–22。以下按“为什么 → 操作系统底座 → I/O 实践”重新组织，保留原书主线，但不逐段翻译。

“异步更快”只说对了一半：它主要省掉的是等待，而不是计算。把这句话想清楚，后面的 Future、Waker 和任务队列才不容易混在一起。

## 先破一个误解：异步省下的是等待

如果一个任务一直在占用 CPU，例如递归计算斐波那契数，把它改写成 `async fn` 不会凭空多出一个核心。异步运行时并不会让算术变快；它做的是在某个任务**等待外部结果**时，让出执行权，让同一执行线程先去推进别的任务。

因此，可以把工作粗略分成两类：

| 工作类型 | 时间花在哪里 | 合适的并发工具 |
| --- | --- | --- |
| CPU 密集型 | 计算、循环、压缩、加密、数值模拟 | 多线程、Rayon、进程并行 |
| I/O 密集型 | 等网络、磁盘、数据库、定时器 | async 任务、事件驱动或线程池 |

原书用洗衣服作比喻：把衣服放进洗衣机后，人不会站在机器前空等，而是顺手去做别的事。异步编程就是在“机器还在转”的窗口里，让程序去处理别的任务。它优化的是**等待期间的吞吐与响应**，不是单次 I/O 的物理延迟。

## 把三种“同时做事”分开

进程、线程和异步任务都能让程序显得同时在推进工作，但它们不在同一层。

| 对比项 | 进程 | 线程 | 异步任务 |
| --- | --- | --- | --- |
| 由谁调度 | 操作系统 | 操作系统 | 用户态运行时 |
| 内存关系 | 通常各自拥有独立地址空间 | 同一进程内共享地址空间 | 同进程内由运行时管理多个任务状态 |
| 创建与切换 | 最重，伴随页表、资源等成本 | 比进程轻，但仍由内核调度 | 通常远轻于创建一个 OS 线程 |
| 最擅长的场景 | 故障隔离、多实例服务 | 利用多核做并行计算 | 大量短生命周期的等待型工作 |
| 主要风险 | 进程间通信要序列化 | 数据竞争、锁竞争与线程开销 | 阻塞执行线程、调度饥饿、取消与顺序问题 |

### 进程：隔离最彻底，也最重

进程是操作系统分配资源的单位，拥有自己的地址空间和 PID。一个进程崩溃或访问越界，通常不会直接改写另一个进程的内存。这种隔离是实打实的优点：原书提到 PostgreSQL 的“每连接一个进程”模型，连接之间的内存保护和故障边界都很清晰。

代价也清楚：进程创建和上下文切换更贵，共享数据要先经过序列化、管道或共享内存等 IPC 机制。原书把四个 HTTP 请求放进四个进程，测得的 123 ms 与 async 版本的 137 ms 很接近；这说明“等待可以重叠”，却不说明进程比 async 更适合做 I/O 并发。进程占用的资源、调度成本和通信复杂度都更高。

`tokio::process::Command` 可以在 Tokio 任务里异步等待子进程输出，但“用 async 包装了进程”仍然不改变其重量级本质。这里的关键不是二选一，而是知道隔离的代价由谁支付。

### 线程：共享内存，也共享责任

线程是操作系统调度的基本单位。同一进程内的线程共享地址空间，因此多个 CPU 核心可以真正并行执行计算。Rust 的 `std::thread::spawn` 返回 `JoinHandle<T>`，调用 `join` 可以等待线程完成并取回结果。

共享所有权通常交给 `Arc<T>`：原子引用计数让多个线程持有同一块数据，最后一个引用释放时才销毁。需要可变访问时，再放进 `Mutex<T>`，同一时刻只允许一个线程取得锁。原书还介绍了 `Condvar`：线程发现条件不满足时睡眠，另一个线程修改共享状态后发出通知将其唤醒。

这套“共享状态 + 锁 + 条件变量”的模型很重要，因为异步运行时最终仍要落到线程上执行任务。不过它也提醒我们：**有了共享内存，不等于所有并发问题都消失**。死锁、锁竞争、持锁跨越 `.await` 都是后续要避开的坑。原书用 `fibonacci(50)` 比较单线程与四线程，在作者机器上没有观察到理想加速；一次计时不能推翻多核并行的原理，性能仍取决于核心数、实现、调度与测量环境。

### 异步任务：在等待点合作让出

异步任务不是操作系统线程。一个运行时 worker 线程可以承担许多任务：它调用任务的 `poll`，任务运行到某个 `await` 尚不能完成，就把执行权交还运行时，worker 随即去 poll 别的任务。这就叫**协作式多任务**：任务必须主动在 `.await` 处让出；如果两段 `.await` 之间写了很重的同步循环，worker 仍然会被独占。

这里有两个常见误解：

1. **“async 就是单线程”不准确。** 一个 worker 可以交错推进许多任务，但 Tokio 默认的多线程运行时也有多个 worker。并发（同时有多个任务在进展）不等于并行（同一时刻在多个核心上执行）。
2. **“给函数加上 `async` 就开始运行”不准确。** 调用 `async fn` 只创建一个惰性的 Future；它要等被 `.await`、被 `join` 轮询，或被运行时当作任务调度，才开始推进。

## 四个 HTTP 请求：等待怎样重叠

原书用一组请求展示了最朴素的收益。下面的 Cargo 依赖沿用原书时代的 SemVer 要求；如果使用更新的 `reqwest` 大版本，API 可能需要小幅迁移。

<p class="code-caption">Cargo.toml · 原书第 1 章的最小组件</p>

```toml
[dependencies]
tokio = { version = "1", features = ["full"] }
reqwest = { version = "0.11", features = ["json"] }
```

如果这样写：

```rust
let first = reqwest::get(url).await?;
let second = reqwest::get(url).await?;
let third = reqwest::get(url).await?;
let fourth = reqwest::get(url).await?;
```

那么第二个请求要等第一个完全结束才会发起。语法上出现了 `async` 和 `await`，时间线仍是串行的：实际耗时约等于四次延迟相加。原书观察到单个请求约 140 ms、四个串行请求约 656 ms。

把四个 Future 交给 `tokio::join!` 或 `tokio::try_join!`，它们会在**同一个任务内**被交替轮询。四个请求都发出后，执行线程不必傻等第一个响应，而是去检查其余请求是否就绪：

<p class="code-caption">同一个任务里重叠四次网络等待</p>

```rust
use std::time::Instant;

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let url = "https://jsonplaceholder.typicode.com/posts/1";
    let started = Instant::now();

    let (_a, _b, _c, _d) = tokio::try_join!(
        reqwest::get(url),
        reqwest::get(url),
        reqwest::get(url),
        reqwest::get(url),
    )?;

    println!("4 requests: {} ms", started.elapsed().as_millis());
    Ok(())
}
```

<figure class="reading-figure">
  <img src="/images/rust/ch01-waiting-overlap.svg" alt="顺序 await 与 join! 的时间线对比：串行时四个请求各需要一段等待，加入 join! 后发送与等待可以重叠，总耗时接近一次最慢的请求。" width="900" height="430">
  <figcaption><span>图 1</span>同一条时间线按比例示意原书的观测：串行等待会累加，join! 让多个 I/O 等待重叠。网络、DNS 与服务器状态不同，绝对毫秒数不构成保证。</figcaption>
</figure>

`try_join!` 与 `join!` 的区别是错误处理：前者在任意一个 Future 返回 `Err` 时提前返回错误，并丢弃其余 Future；这是好事，也意味着被提前丢掉的 Future 要能承受“做到一半被取消”。这一点在第 2 篇讨论取消安全时还会回来。

注意，`join!` 并没有创建四个新任务。它只是把四个 Future 组合成一个复合 Future，由当前任务轮询。想要让任务独立地交给运行时调度，才会用到 `tokio::spawn` 或第 3 章的自建 `spawn_task`。

## 文件监听：让等待不占着执行线程

原书随后把场景从网络换到文件：`data.txt` 一有变化，就读取内容并打印。它的结构是一个后台循环定期检查元数据，另一个循环等待通知后读文件。

- 检查时间的循环用 `tokio::time::sleep(...).await` 挂起，而不是用 `std::thread::sleep` 把 worker 睡死。
- 检测到修改时间变化后，通过 `tokio::sync::watch` 通道通知读取方；读取方 `.await` 在 `changed()` 上。
- 读文件使用 `tokio::fs::File` 和 `AsyncReadExt`，所以从任务视角看，读操作也会让出执行线程。

原书在这里的布尔通道标记与发送值并不一致，而且 100 ms 轮询会合并极快的连续修改。下面把通知改成递增版本号，便于运行，也能表达“又改了一次”：

<p class="code-caption">一个最小但有边界的文件监听器</p>

```rust
use std::time::SystemTime;
use tokio::io::AsyncReadExt;
use tokio::sync::watch;
use tokio::time::{self, Duration};

async fn read_file(path: &str) -> std::io::Result<String> {
    let mut file = tokio::fs::File::open(path).await?;
    let mut contents = String::new();
    file.read_to_string(&mut contents).await?;
    Ok(contents)
}

async fn watch_file_changes(tx: watch::Sender<u64>) {
    let mut last_modified: Option<SystemTime> = None;
    let mut version = 0u64;

    loop {
        let modified = std::fs::metadata("data.txt")
            .and_then(|metadata| metadata.modified())
            .ok();

        if modified.is_some() && modified != last_modified {
            last_modified = modified;
            version += 1;
            let _ = tx.send(version);
        }

        time::sleep(Duration::from_millis(100)).await;
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let (tx, mut rx) = watch::channel(0u64);
    tokio::spawn(watch_file_changes(tx));

    loop {
        if rx.changed().await.is_err() {
            break;
        }
        if let Ok(contents) = read_file("data.txt").await {
            println!("{contents}");
        }
    }
    Ok(())
}
```

这段代码值得保留的是**职责分离**：一个任务只负责观察并通知，另一个任务只负责等通知再读取。`watch` 通道只保留最新值，多个版本会让 `changed()` 合并成“有更新”，适合“状态最新即可”的场景；如果每一条日志都必须处理，就要换成有缓冲区的消息队列。

还需要补上原书时代之后的两个工程注脚：

> **⚠️ 工程边界**
>
> - `tokio::fs` 并不保证操作系统层面真的异步。在常见平台上，它把阻塞文件操作交给 Tokio 的阻塞线程池，好处是**不占用 async worker**，而不是让硬盘吞吐翻倍。
> - `std::fs::metadata` 仍是同步调用。单次很快，但在高并发服务里反复轮询大量文件，应改用操作系统的文件变更通知（例如 `notify` 这类通知库），别把 100 ms 轮询当成生产级文件监控方案。

## 什么时候不该用 async

可以把原书的判断压缩成一张选择清单：

- **值得用**：服务端同时维持大量网络连接；请求间经常互相等待；需要同时等待多个数据库、RPC、定时器；I/O 延迟远大于计算。
- **不一定值得**：只做一次大文件顺序读写，瓶颈在磁盘带宽；计算密集、没有等待点的循环；很小的命令行脚本，引入运行时反而增加复杂度。
- **不要用它来掩盖阻塞**：`std::thread::sleep`、同步文件读写、长时间持锁或重计算会挡住 worker。计算活可以交给 `spawn_blocking`、专用线程池或直接开线程；同时，不要在一个 worker 上指望 async 让 CPU 计算变成免费并行。
- **它也不保证公平与顺序**：多个任务并发推进后，完成顺序通常由调度、I/O 返回顺序和锁竞争决定。下一章会看到，原书那个“异步审计日志”正是以乱序写入来说明这一点。

把第 1 章收束成三句话：**异步的核心是在等待时让出执行权；任务是运行时的调度单位，而不是线程的别名；选择并发模型，先看瓶颈是 CPU 还是 I/O。** 下一步，我们要拆开 `async fn` 背后的 Future，看它凭什么能被挂起，又凭什么会被重新唤醒。

> **下一篇**：[Future、Pin 与 Waker：拆开 Rust 的 async/await](/rust/async/02-futures-tasks-waker.html)

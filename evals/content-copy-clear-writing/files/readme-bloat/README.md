# Tidepool

## 🌊 Welcome to Tidepool!

In today's fast-paced world of distributed systems, logs are more important than ever. Tidepool is a groundbreaking, cutting-edge command-line tool that seamlessly empowers developers to harness the full potential of their logs, fostering a more robust and observable development experience. Whether you're a seasoned SRE or just getting started, Tidepool stands as a testament to what modern tooling can achieve.

## ✨ Key Features

- **🚀 Blazing Fast**: Tidepool leverages a highly optimized streaming engine, ensuring that you never miss a beat.
- **🔗 Multi-Source Tailing**: Tidepool can tail up to 5 sources at once (files, Docker containers, or `journald` units), interleaving lines by timestamp and highlighting the power of unified observability.
- **🔍 Powerful Filtering**: Utilize the `--grep` flag to delve into your logs with regular expressions, facilitating a deeper understanding of your system's behavior.
- **⏱️ Time Travel**: It is worth noting that the `--since` flag allows users to go back in time (e.g. `--since 15m` or `--since 2h`), which is crucial for incident response.
- **🎨 Beautiful Output**: Each source is assigned its own color, showcasing Tidepool's commitment to developer experience.

## 📦 Installation

Getting started with Tidepool is a breeze! In order to install Tidepool, you will need to make sure that you have Node.js version 18 or higher installed on your machine. Once you have done that, you can simply run the following command in your terminal:

```bash
npm install -g tidepool@2.3
```

It should be noted that Windows is not currently supported at this point in time, although WSL2 has been reported to work by some members of our vibrant community.

## 🛠️ Usage

Using Tidepool is incredibly intuitive. To tail two files at the same time, you would run:

```bash
tidepool app.log worker.log --since 15m --grep "ERROR|WARN"
```

Configuration is handled via a file located at `~/.tidepool.toml`, which serves as the central hub for all of your preferences. Settings in the config file are overridden by command-line flags, providing a flexible and powerful configuration experience.

## 🚦 Exit Codes

Tidepool returns exit code `0` when it is stopped normally with Ctrl-C, exit code `2` when a source cannot be opened, and exit code `3` when the `--grep` pattern is not a valid regular expression. These exit codes play a vital role in enabling seamless integration with your scripts and CI pipelines.

## 🤝 Contributing

We would absolutely love for you to contribute to Tidepool! Your contributions, no matter how big or small, are what make the open-source community such an amazing place to learn, inspire, and create. Please read `CONTRIBUTING.md` before opening a pull request, and note that all PRs must pass `npm test`.

## 📄 License

Tidepool is released under the MIT License.

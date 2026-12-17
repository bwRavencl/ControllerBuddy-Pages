<!-- markdownlint-disable-file line-length -->

# ControllerBuddy-Pages

## 📖 Description

This repository hosts the source code behind the official ControllerBuddy homepage.  
To learn more about ControllerBuddy, visit the site at [controllerbuddy.org](https://controllerbuddy.org).

## 🛠️ Development

### 💻 Native

To test the site locally on the host, follow these steps:

1. Install [Ruby](https://www.ruby-lang.org) and [Bundler](https://bundler.io).
2. Configure Bundler to install gems locally:

    ```sh
    bundle config set --local path vendor/bundle
    ```

3. Install the required gems:

    ```sh
    bundle install
    ```

4. Serve the site locally:

    ```sh
    bundle exec jekyll serve --baseurl=''
    ```

### 📦 Development Containers

To test the site locally using the [dev container CLI](https://github.com/devcontainers/cli), follow these steps:

1. Create and start the container:

    ```sh
    devcontainer up
    ```

2. Serve the site locally:

    ```sh
    devcontainer exec bundle exec jekyll serve --host 0.0.0.0 --baseurl=''
    ```

Once the server is running, open your web browser and navigate to <http://localhost:4000> to view the site.

## ⚖️ License

[Attribution-NonCommercial-NoDerivatives 4.0 International](LICENSE)

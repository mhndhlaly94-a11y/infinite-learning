# Code editor

## Start

On Windows, open `start-editor.bat` to open the site at http://127.0.0.1:8765.
Keep the runner window open if it started a new runner. The site can also be
opened through Live Server on port 5500 while the runner is active.

The runner requires Python and Node.js. HTML previews directly in the browser.
The project includes local runtimes for Python, JavaScript, NodeJS, Java,
C, C++, PHP, C#, PyTorch, Lua, React, PostgreSQL and Pygame on this Windows
workspace. C# requires the .NET SDK. Spring Boot is also bundled. The first
Spring Boot run may download
Maven dependencies and take several minutes. Stop ends a running program.
Pygame graphics open in a local window. Text output appears in the console.

## Database connections

MySQL, MongoDB and Oracle PL/SQL require a database and its command-line client.
Start the runner from a terminal where the corresponding client is on PATH.

- MySQL uses `mysql` and its normal client configuration.
- MongoDB uses `mongosh` and connects to its default local server.
- PL/SQL uses `sqlplus` and the `ORACLE_CONNECT` environment variable in
  SQL*Plus connection format. Use a development database.

PostgreSQL uses a temporary embedded database when `psql` is unavailable.
Each embedded run starts with a fresh database. Statements in the same run
share that database.

## Reinstall bundled dependencies

From the `editor-runtime` folder, run:

    npm ci
    python -m pip install --target python-packages pygame torch --extra-index-url https://download.pytorch.org/whl/cpu
    python -m pip install --target tool-packages jdk4py ziglang lupa

Java also needs `ecj.jar` in `editor-runtime`. Maven may be installed on PATH
or unpacked under `editor-runtime/tools/apache-maven-3.9.11`.
For native C and C++, GCC or Clang on PATH is used first. On Windows the
bundled MinGW toolchain is preferred when present.

## Editor shortcuts

- Ctrl+Enter runs the current code.
- Ctrl+Z undoes, and Ctrl+Shift+Z or Ctrl+Y redoes.
- Ctrl+S saves locally, and Ctrl+F opens search.
- Tab inserts two spaces. Shift+Tab moves focus out of the editor.

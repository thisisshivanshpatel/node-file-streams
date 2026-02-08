#!/usr/bin/env node
const fs = require("fs");
const readline = require("readline");
const stream = require("stream");
const { styleText } = require("node:util");

const args = process.argv; // provide access to input array
const commands = ["read", "write", "copy", "reverse"];

const getHelpText = function () {
  const helpText = `
    simplecli is a simple cli program to demonstrate how to handle files using streams.
    usage:
        mycliprogram <command> <path_to_file>

        <command> can be:
        read: Print a file's contents to the terminal
        write: Write a message from the terminal to a file
        copy: Create a copy of a file in the current directory
        reverse: Reverse the content of a file and save its output to another file.

        <path_to_file> is the path to the file you want to work with.
    `;
  console.log(helpText);
};

let command = "";

if (args.length < 3) {
  getHelpText();
  return;
} else if (args.length > 4) {
  console.log("More arguments provided than expected");
  getHelpText();
  return;
} else {
  command = args[2];
  if (!args[3]) {
    console.log("This tool requires at least one path to a file");
    getHelpText();
    return;
  }
}

switch (commands.indexOf(command)) {
  case 0:
    console.log("command is read");
    read(args[3]);
    break;
  case 1:
    console.log("command is write");
    write(args[3]);
    break;
  case 2:
    console.log("command is copy");
    copy(args[3]);
    break;
  case 3:
    console.log("command is reverse");
    reverse(args[3]);
    break;
  default:
    console.log(
      "You entered a wrong command. See help text below for supported functions",
    );
    getHelpText();
    return;
}

function read(filePath) {
  const readableStream = fs.createReadStream(filePath, "utf-8");

  readableStream.on("error", (err) => {
    console.log(
      styleText(
        ["bgRed", "bold"],
        `An error occurred while reading to the file. Error: ${err.message}`,
      ),
    );
  });

  readableStream.on("data", (chunk) => {
    console.log(chunk);
  });
}

function write(filePath) {
  const writeableStream = fs.createWriteStream(filePath);

  writeableStream.on("error", (err) => {
    console.log(
      styleText(
        ["bgRed", "bold"],
        `An error occurred while writing to the file. Error: ${err.message}`,
      ),
    );
  });

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "Enter a sentence:",
  });

  rl.prompt();

  rl.on("line", (line) => {
    switch (line.trim()) {
      case "exit":
        rl.close();
        break;
      default:
        const sentence = line + "\n";
        writeableStream.write(sentence);
        rl.prompt();
        break;
    }
  }).on("close", () => {
    writeableStream.end();
    writeableStream.on("finish", () => {
      console.log(
        styleText(
          ["green", "bold"],
          `All your sentences have been written to ${filePath}`,
        ),
      );
    });
    setTimeout(() => {
      process.exit(0);
    }, 100);
  });
}

function copy(filePath) {
  const inputStream = fs.createReadStream(filePath);
  const fileCopyPath =
    filePath.split(".")[0] + "-copy." + filePath.split(".")[1];
  const outputStream = fs.createWriteStream(fileCopyPath);

  console.log(
    styleText(["bgCyan", "bold"], "Piping the data in output stream"),
  );

  inputStream.pipe(outputStream);

  outputStream.on("finish", () => {
    console.log(
      styleText(
        ["bgGreen", "bold"],
        `You have successfully created a ${filePath} copy. The new file name is ${fileCopyPath}`,
      ),
    );
  });
}

function reverse(filePath) {
  const readStream = fs.createReadStream(filePath);
  const reversedDataFilePath =
    filePath.split(".")[0] + "-reversed." + filePath.split(".")[1];
  const writeStream = fs.createWriteStream(reversedDataFilePath);

  const reverseStream = new stream.Transform({
    transform(data, encoding, callback) {
      const reversedData = data.toString().split("").reverse().join("");
      this.push(reversedData);
      callback();
    },
  });

  readStream
    .pipe(reverseStream)
    .pipe(writeStream)
    .on("finish", () => {
      console.log(
        styleText(
          ["bgGreen", "bold"],
          `Finished reversing the contents of ${filePath} and saving the output to ${reversedDataFilePath}`,
        ),
      );
    });
}

console.log("Program Started");

setTimeout(() => {
    console.log("setTimeout Executed");
}, 0);


setImmediate(() => {
    console.log("setImmediate Executed");
});

process.nextTick(() => {
    console.log("process.nextTick Executed");
});

console.log("Program Ended");


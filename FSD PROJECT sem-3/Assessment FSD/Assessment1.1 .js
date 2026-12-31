const EventEmitter = require('events');

class SessionManager extends EventEmitter {
  // trigger: sirf greet ya exit ko emit karega
  trigger(command, ...args) {
    if (command === 'greet' || command === 'exit') {
      this.emit(command, ...args);
    } else {
      console.log(`Unknown event: ${command}`);
    }
  }
}

const session = new SessionManager();

// 1. greet listener
session.on('greet', (username) => {
  console.log(`Hello, ${username}! Welcome.`);
});

// 1. exit listener
session.on('exit', (code) => {
  console.log(`Session closed with code ${code}. Goodbye!`);
});

// 2. once listener: sirf pehli baar chalega
session.once('greet', () => {
  console.log('First login of the day!');
});

// 6. error listener (emit karne se PEHLE lagana zaroori hai)
session.on('error', (err) => {
  console.log(`Error caught: ${err.message}`);
});

// 4. greet 3 baar alag usernames ke saath
session.trigger('greet', 'Pranjul');
session.trigger('greet', 'Anujeet');
session.trigger('greet', 'Eklavya');

// greet ka listener count
console.log(`Listener count for greet: ${session.listenerCount('greet')}`);

// 5. exit code 0 ke saath, phir unknown command
session.trigger('exit', 0);
session.trigger('login');

// 6. error event emit
session.emit('error', new Error('Something went wrong!'));
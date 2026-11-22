const EventEmitter = require('events');


class Element extends EventEmitter {
  constructor(name, parent) {
    super();
    this.name = name;
    this.parent = parent || null;   
  }

  addEventListener(type, handler) {
    this.on(type, handler);
  }

  removeEventListener(type, handler) {
    this.off(type, handler);
  }

  dispatchEvent(type, data) {
    let stopped = false;

    
    const event = {
      type: type,
      target: this,
      currentTarget: this,
      data: data,
      stopPropagation: function () {
        stopped = true;
      }
    };

    
    let current = this;
    while (current !== null && stopped === false) {
      event.currentTarget = current;
      current.emit(type, event);
      current = current.parent;
    }
  }
}


// ---------- STEP 1: Hierarchy banao ----------
const document = new Element('document', null);
const form = new Element('form', document);
const button = new Element('button', form);

function documentHandler(e) {
  console.log('document got it | target=' + e.target.name + ' currentTarget=' + e.currentTarget.name);
}

function formHandler(e) {
  console.log('form got it     | target=' + e.target.name + ' currentTarget=' + e.currentTarget.name);
}

function buttonHandler(e) {
  console.log('button got it   | target=' + e.target.name + ' currentTarget=' + e.currentTarget.name);
}

document.addEventListener('click', documentHandler);
form.addEventListener('click', formHandler);
button.addEventListener('click', buttonHandler);

console.log('\n SCENARIO A: normal click');
button.dispatchEvent('click');



function formStopHandler(e) {
  console.log('form is stopping propagation now');
  e.stopPropagation();
}
form.addEventListener('click', formStopHandler);  

console.log('\n SCENARIO B: form stops propagation ');
button.dispatchEvent('click');



button.removeEventListener('click', buttonHandler);

console.log('\n SCENARIO C: button listener removed ');
button.dispatchEvent('click');

function formKeypressHandler(e) {
  console.log('form got keypress | target=' + e.target.name);
}
form.addEventListener('keypress', formKeypressHandler);

console.log('\n EXTRA: keypress on form ');
form.dispatchEvent('keypress');
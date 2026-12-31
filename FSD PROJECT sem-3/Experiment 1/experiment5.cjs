const http = require('http');

let items = ['Apple','Banana'];

const server = http.createServer((req , res) =>{
    res.setHeader('Content-Tyoe','application/json');

    if(req.method === 'GET'){
        res.end(JSON.stringify(items));
    }

    else if(req.method === 'POST'){
        req.on('data' , chunk => body += chunk);
        req.on('end',() => {
        items.push(newitem);
        res.end("Item added:"+ body);
    });
   }
});

server.listen(4000,() => {
    console.log("Server running on port 4000");
});
import http from 'http';
import fs from 'fs';
import url from 'url';
import 'dotenv/config';

const host = 'localhost';
const port = 3010;

if (!fs.existsSync('./logs')) {
    fs.mkdirSync('./logs');
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    res.setHeader('Content-Type', 'application/json');

    const clientKey = req.headers['x-api-key'];
    if (!clientKey || clientKey !== process.env.API_KEY) {
        res.writeHead(401);
        return res.end(JSON.stringify({ error: "Unauthorized" }));
    }

    if(pathname === '/products' && method ==='POST'){
        console.log("Listened on /products POST");
        return res.end(JSON.stringify({ message: 'Data received' }));
    }

});

server.listen(port, host, () => {
    console.log(`Final API running at http://${host}:${port}/`);
});
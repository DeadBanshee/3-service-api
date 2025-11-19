const http = require('http');
const url = require('url');
const dotenv = require('dotenv').config();;

const host = 'localhost';
const port = 3007;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    res.setHeader('Content-Type', 'application/json');

    if (pathname === '/products' && method === 'GET') {
        console.log("Listened on /products GET");
        res.writeHead(200);
        return res.end(JSON.stringify({ message: "Products endpoint (GET)" }));
    }

    if (pathname === '/products' && method === 'POST') {
        console.log("Listened on /products POST ", process.env.API_KEY);
        let body = "";

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', async () => {
            try {
                const data = JSON.parse(body);

                const newItemSet = [];

                for (const item of data) {
                    let newItemEntry = {};
                    newItemEntry.title = item.name;
                    newItemEntry.id = item.id?.toString() ?? '0';

                    let price = String(item.price ?? '').replace(/[^0-9.]/g, '') || '0';
                    newItemEntry.price_cents = parseFloat(price) * 100;

                    newItemEntry.stock = Math.max(0, Math.floor(parseFloat(item.stock) || 0));

                    newItemEntry.category = item.category
                        ?.trim()
                        .split(/\s+/)
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                        .join(' ')
                        || 'Outros';

                    newItemEntry.description = item.description;

                    newItemEntry.last_update = 
                        isValidIsoFormat(item.updated_at)
                        ? item.updated_at
                        : new Date().toISOString();

                    newItemSet.push(newItemEntry);
                }

                const response = await fetch('http://localhost:3010/products', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-key': process.env.API_KEY
                    },
                    body: JSON.stringify(newItemSet)
                });

                const finalApiResult = await response.json();

                console.log("Final API responded:", finalApiResult);

                res.writeHead(200);
                return res.end(JSON.stringify({
                    status: "success",
                    forwarded_to_final_api: true,
                    sanitized: newItemSet,
                    final_api_response: finalApiResult
                }));

            } catch (err) {
                console.error("ERR:", err);
                res.writeHead(400);
                res.end(JSON.stringify({ error: "Invalid JSON" }));
            }
        });

        return;
    }

    res.writeHead(404);
    return res.end(JSON.stringify({ error: "Not Found" }));
});

server.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port}/`);
});


function isValidIsoFormat(dateString) {
  const isoRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?)?$/;
  return isoRegex.test(dateString);
}
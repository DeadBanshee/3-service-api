import { post } from './utils/http.js';
import fs from 'fs';

const getJson = () =>{
    try {
        const data = fs.readFileSync('./data/products.json', 'utf8');
        const jsonObject = JSON.parse(data);
        return jsonObject;
    } catch (error) {
        console.error('Error reading or parsing file (sync):', error);
    }
}

const sendToMiddleware = async() => {
    const jsonObject = getJson();

    if(!jsonObject){
        return 'error';
    }

    const dataSend = await post('/products', jsonObject);
    console.log(dataSend.data.final_api_response);

}

sendToMiddleware();
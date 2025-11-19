import 'dotenv/config';
import { get } from './utils/http.js';

export async function fetchAll(){

    const res = await get('/products');
    console.log(res.data);


}

fetchAll();
import {makeHandler} from './handler.mjs';
Deno.serve(makeHandler({getSecret:()=>Deno.env.get('STEPAN_SUTOCHNO_ICAL_URL')}));

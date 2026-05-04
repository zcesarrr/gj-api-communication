import "dotenv/config";

import crypto from "crypto";

const GJ_API_URL = "https://api.gamejolt.com/api/game/v1_2";
const GJ_GAME_ID = process.env.GJ_GAME_ID;
const GJ_PRIVATE_KEY = process.env.GJ_PRIVATE_KEY;

export async function sendRequest(endpoint: string, username: string, userToken: string, parameters?: { key: string, value: string | number | boolean }[]) {
    let parametersString = "";

    if (parameters) {
        parameters.forEach(param => {
            const getValue = (): string => {
                if (typeof param.value === "boolean") return param.value ? "true" : "false";
                if (typeof param.value === "number") return param.value.toString();

                return param.value;
            };
            
            parametersString += `&${param.key}=${getValue()}`
        });
    }

    const urlBase = `${GJ_API_URL}${endpoint}/?game_id=${GJ_GAME_ID}&username=${username}&user_token=${userToken}${parametersString}`;
    const urlEncoded = crypto.createHash("md5").update(`${urlBase}${GJ_PRIVATE_KEY}`).digest("hex");
    const urlResult = `${urlBase}&signature=${urlEncoded}`;

    const res = await fetch(urlResult);

    const json: any = await res.json();
    
    return json;
}

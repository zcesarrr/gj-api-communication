import e from "express";
import type { Express, Request, Response } from "express";
import { sendRequest } from "./libs/gj.js";

const PORT = process.env.PORT;

const app: Express = e();
app.use(e.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
    res.status(200).send("Hello!");
});

app.post("/trophies", async (req: Request, res: Response) => {
    const raw = req.query.raw === "true";
    const { username, userToken } = req.body;

    try {
        const data: any = await sendRequest("/trophies", username, userToken);

        if (data.response.success === "false") {
            if (raw) {
                return res.status(400).send(data.response.message);
            }

            return res.status(400).json({
                success: false,
                error: data.response.message,
                data: null,
            });
        }

        if (raw) {
            let result = "";

            data.response.trophies.forEach((trophy: any) => {
                result += `${trophy.id}||${trophy.title}||${trophy.difficulty}||${trophy.description}||${trophy.image_url}||${trophy.achieved}~~`
            });

            return res.status(200).send(result);
        }

        res.status(200).json({
            success: true,
            error: null,
            data: data.response.trophies,
        });
    } catch (err) {
        console.error(err);

        if (raw) {
            return res.status(500).send("Something went wrong!");
        }

        res.status(500).json({
            success: false,
            error: "Something went wrong",
            data: null,
        });
    }
});

app.listen(PORT);

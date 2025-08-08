const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config()
const app = express()
const port = 3000;

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.vuskb8c.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true, 
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // await client.connect();
        const database = client.db("userdb");
        const cookUsers = database.collection("cookUsers");
        const recipie = database.collection("recipie");

        app.post("/", async(req, res) => {
            const result = await cookUsers.insertOne(req.body);
            res.send(result);
            // console.log(req.body)
        })

        app.post("/addRecipe", async(req, res) => {
            console.log({...req.body, likes: 0});
            const result = await recipie.insertOne({...req.body, likes: 0});
            res.send(result);
        })

        // app.get("/top6", async (req, res) => {
        //     const cursor = recipie.find({}, { sort: { "likes": -1 }, });
        //     let result = await cursor.toArray();
        //     if(result.length > 6) {
        //         result = result.slice(0, 6)
        //     }
        //     res.send(result); 
        // })

        app.get("/top6", async (req, res) => {
            const cursor = recipie.find({}, { sort: { "likes": -1 }, }).limit(6);
            let result = await cursor.toArray();
            res.send(result);
        })

        app.get("/details/:id", async(req, res) => {
            let id = req.params.id;

            let query = { _id: new ObjectId(id) }
            const cursor = recipie.find(query)
            const result = await cursor.toArray();
            res.send(result[0]);
        })

        app.delete("/delete/:id", async(req, res) => {
            let id = req.params.id;

            let query = {_id: new ObjectId(id)};
            const result = await recipie.deleteOne(query);
            res.send(result);
        })

        app.put("/likes/:id", async(req, res) => {
            const updatedLike = parseInt(req.body.likes) + 1;
            const id = req.params.id;
            console.log(updatedLike, id);

            const filter = {_id: new ObjectId(id)};
            const updatedDocument = {
                $set: {
                    likes: updatedLike
                }
            }

            const result = await recipie.updateOne(filter, updatedDocument);
            res.send(result);
        })

        app.post("/googleUser", async(req, res) => {
            let email = req.body.email;
            console.log(req.body);
            let query = {email: email}

            const cursor = cookUsers.find(query)
            const result = await cursor.toArray();
            if(result.length === 0) {
                const res = await cookUsers.insertOne(req.body);
            } 
            res.send(result);
        })

        app.put("/updates/:id", async(req, res) => {
            const updatedData = req.body;
            id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const updatedDocument = {
                $set: {
                    ...updatedData
                }
            }

            const result = await recipie.updateOne(filter, updatedDocument);
            res.send(result);
        })

        app.get("/", async(req, res) => {
            const cursor = recipie.find();
            let result = await cursor.toArray();
            res.send(result); 
        })
        

    } finally {

    }
}

run().catch(console.log)

app.listen(port, () => {
    console.log(`Server is runnng on port ${port}`);
})
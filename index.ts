import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

type LD = {
 id: number;        
 filmName: string;     
 rotationType: "CAV" | "CLV";
 region: string;    
 lengthMinutes: number;     
 videoFormat: "NTSC" | "PAL";    
}


let ld: LD[] = [
   { id: 1,
     filmName: "The Legend of Zelda: BOTW",
     rotationType: "CAV",
     region: "Adventure",
     lengthMinutes: 120,
     videoFormat: "NTSC"
   },
   { id: 2,
     filmName: "Hades",
     rotationType: "CLV",
     region: "Roguelike",
     lengthMinutes: 135,
     videoFormat: "PAL"
   }
];


app.get("/", (_req, res) => {
 res.json({
   message: "Hey, estás conectado"
 });
});


app.get("/ld", (_req, res) => {
 res.json(ld);
});


app.get("/ld/:id", (req, res) => {
 const idParams = req.params.id;
 const realId = Number(idParams);
 const buscado = ld.find((elem) => elem.id === realId);


 if (buscado) {
   res.json(buscado);
 } else {
   res.status(404).json({
     message: "Disco no encontrado",
   });
 }
});

app.post("/ld", (req, res) => {

 const lastid = ld.at(-1)?.id;
 const newid = lastid ? lastid + 1 : 0;


 const newfilmName = req.body.filmName;
 const newrotationType = req.body.rotationType;
 const newregion = req.body.region;
 const newlengthMinutes = req.body.lengthMinutes;
 const newvideoFormat = req.body.videoFormat;

 const newLD: LD = {
   id: newid,
   filmName: newfilmName,
   rotationType: newrotationType,
   region: newregion,
   lengthMinutes: newlengthMinutes,
   videoFormat: newvideoFormat
 };


 if (
   newfilmName &&
   newrotationType &&
   typeof newfilmName === "string" &&
   typeof newrotationType === "string" &&
   typeof newregion === "string" &&
   typeof newlengthMinutes === "number" &&
   typeof newvideoFormat === "number"
 ) {
   ld.push(newLD);
   res.status(201).json(newLD);
 } else {
   res.status(400).send("Cuerpo de solicitud incorrecto para creación");
 }
});


app.put("/ld/:id", (req, res) => {
 const id = Number(req.params.id);
 ld = ld.map((elem) =>
   id == elem.id ? { ...elem, ...req.body } : elem
 );
 res.status(202).send("Disco modificado");
});


// Borra el equipo cuyo id coincide con el de la URL
app.delete("/ld/:id", (req, res) => {
 const id = Number(req.params.id);
 const discoExiste = ld.some((elem) => elem.id === id);


 if (! discoExiste) {
   return res.status(404).json({ message: "Disco no encontrado" });
 }


 ld = ld.filter((elem) => elem.id !== id);
 res.status(200).json({ message: "Disco eliminado correctamente" });
});


// Cliente Axios que prueba la API paso a paso
async function testApi() {
 const baseURL = "http://localhost:3000";


 try {
   // (GET) PEDIR TODOS LOS DISCOS 
   const respuestaGet = await axios.get(`${baseURL}/ld`);
   console.log("Discos iniciales:", respuestaGet.data);


   // (POST) CREAR UN DISCO NUEVO 
   const respuestaPost = await axios.post(`${baseURL}/ld`, {
     filmName: "Mario Bros",    
     rotationType: "CAV", 
     region: "Arcade",  
     lengthMinutes: 118,     
     videoFormat: 10
   });
   console.log("Nuevo disco creado:", respuestaPost.data);


   // (GET) VOLVER A PEDIR LA LISTA 
   const respuestaGet2 = await axios.get(`${baseURL}/ld`);
   console.log("Discos después del POST:", respuestaGet2.data);


   // (DELETE) BORRAR EL DISCO CREADO 
   await axios.delete(`${baseURL}/ld/${respuestaPost.data.id}`);
   console.log(`Disco con id ${respuestaPost.data.id} eliminado.`);


   // PEDIR LISTA FINAL
   const respuestaGetFinal = await axios.get(`${baseURL}/ld`);
   console.log("Discos finales:", respuestaGetFinal.data);


 } catch (error) {
   console.log("Error en testApi:", error);
 }
}


// Escuchar el puerto y ejecutar testApi después de 1 segundo
app.listen(port, "0.0.0.0", () => {
 console.log(`Servidor en http://localhost:${port}`);
 setTimeout(() => {
   testApi();
 }, 1000);
});

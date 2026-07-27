const path = require("node:path")
const { Pool } = require('pg')
const express = require("express")
const app = express()                      // instancia de nuestro servidor

const PORT = process.env.PORT || 3000

const pool = new Pool({
    connectionString: "postgres://postgres:admin_123@localhost:5432/clientes"
})

app.use(express.static(path.join(__dirname, "/public")))
app.use(express.json()) // habilita el req.body para jsons
app.use(express.urlencoded())   // habilita el req.body para formularios

app.get("/clientes", async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM clientes;')

        res.status(200).json({
            data: result.rows,
            count: result.rowCount
        })
    } catch (error) {
        console.error(error)
        res.json({
            error: "Hubo un error al consultar los datos."
        })
    }
})

app.get("/clientes/:rut", async (req, res) => {
    const { rut } = req.params

    try {
        const result = await pool.query("SELECT * FROM clientes WHERE rut = $1", [rut])

        res.json({
            data: result.rows,
            count: result.rowCount
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({
            error: "Hubo un error al consultar los datos"
        })
    }
})

app.post("/clientes", async (req, res) => {
    const { nombre, rut, edad } = req.body 
     if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({
            error: "El nombre es obligatorio y debe ser texto."
        })
    }
    
    if (!rut || typeof rut !== "string" || rut.trim() === "") {   // validación del rut
        return res.status(400).json({
            error: "El rut es obligatorio."
        })
    }
    
    if (!edad || isNaN(edad) || edad <= 0) {        // validación de la edad
        return res.status(400).json({
            error: "La edad es obligatoria y debe ser un número mayor a 0."
        })
    }
    try {
        const result = await pool.query("INSERT INTO clientes(rut, nombre, edad) VALUES($1, $2, $3) RETURNING *", [rut, nombre, edad])

        res.status(201).json({
            data: result.rows
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            error: "Hubo un error al insertar el nuevo registro"
        })
    }
})


app.put("/clientes/:rut", async (req, res) => {
    const { rut } = req.params
    const { nombre, edad } = req.body

    if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({
            error: "El nombre es obligatorio y debe ser ser en formato de texto"
        })
    }

    if (!edad || isNaN(edad) || edad <= 0) {
        return res.status(400).json({
            error: "La edad es obligatoria y debe ser un número mayor a 0"
        })
    }

    try {
        const result = await pool.query("UPDATE clientes SET nombre = $1, edad = $2 WHERE rut = $3 RETURNING *", [nombre, edad, rut])

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "No existe cliente con ese rut"
            })
        }

        res.status(200).json({
            data: result.rows
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            error: "Error al actualizar al cliente"
        })
    }
})


app.put("/clientes/:rut", async (req, res) => {
    const { rut } = req.params
    const { nombre, edad } = req.body

    if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({
            error: "El nombre es obligatorio y debe cumplir con formato de texto"
        })
    }

    if (!edad || isNaN(edad) || edad <= 0) {
        return res.status(400).json({
            error: "La edad debe ser obligatoria y debe ser un número mayor a 0"
        })
    }

    try {
        const result = await pool.query("UPDATE clientes SET nombre = $1, edad = $2 WHERE rut = $3 RETURNING *", [nombre, edad, rut])

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "No existe cliente con ese rut."
            })
        }

        res.status(200).json({
            data: result.rows
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            error: "Error al actualizar el cliente"
        })
    }
})

    app.listen(PORT, () => {
        console.log(`server running on http://localhost:${PORT}`)
    })
# Node.js and Express Notes REST API

A simple REST API for managing notes using Node.js and Express.

## Features
- Get all notes
- Get note by ID
- Create a new note
- Update an existing note
- Delete a note
- Input validation
- Error-handling middleware

## Installation

npm install

## Run Server

node server.js

## API Base URL

http://localhost:5000

## API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/notes | Get all notes |
| GET | /api/notes/:id | Get a note |
| POST | /api/notes | Create a note |
| PUT | /api/notes/:id | Update a note |
| DELETE | /api/notes/:id | Delete a note |

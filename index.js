
require('dotenv').config();

const express = require('express');
const axios = require('axios');

const app = express();

// =====================================
// EXPRESS CONFIGURATION
// =====================================

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// =====================================
// HUBSPOT CONFIGURATION
// =====================================

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;

const BOOKS_OBJECT_ID = '2-257444370';

const BOOKS_API_URL =
    `https://api.hubapi.com/crm/v3/objects/${BOOKS_OBJECT_ID}`;

const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// =====================================
// ROUTE 1: HOMEPAGE - GET BOOKS
// =====================================

app.get('/', async (req, res) => {
    try {
        const response = await axios.get(BOOKS_API_URL, {
            headers,
            params: {
                properties: 'name,book_title,author,isbn'
            }
        });

        const data = response.data.results || [];

        res.render('homepage', {
            title: 'My Books Library',
            data: data
        });

    } catch (error) {
        console.error(
            'ERROR RETRIEVING BOOKS:',
            error.response?.data || error.message
        );

        res.status(500).send(
            'Unable to retrieve Books records from HubSpot.'
        );
    }
});

// =====================================
// ROUTE 2: DISPLAY THE BOOK FORM
// =====================================

app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
    });
});

// =====================================
// ROUTE 3: CREATE A NEW BOOK
// =====================================

app.post('/update-cobj', async (req, res) => {

    console.log('FORM DATA RECEIVED:', req.body);

    // Accept common form field names
    const bookTitle =
        req.body.book_title ||
        req.body.title ||
        req.body.bookTitle ||
        req.body['Book Title'] ||
        req.body.name;

    const author =
        req.body.author ||
        req.body.book_author;

    const isbn =
        req.body.isbn ||
        req.body.ISBN;

    // Check required information
    if (!bookTitle || !author) {
        console.error('Missing book title or author.');

        return res.status(400).send(
            'Please provide both a book title and an author.'
        );
    }

    // Prepare the HubSpot record
    const newBook = {
        properties: {
            name: req.body.name || bookTitle,
            book_title: bookTitle,
            author: author,
            isbn: isbn || ''
        }
    };

    try {
        const response = await axios.post(
            BOOKS_API_URL,
            newBook,
            { headers }
        );

        console.log('BOOK SUCCESSFULLY CREATED!');
        console.log('New Book ID:', response.data.id);

        res.redirect('/');

    } catch (error) {
        console.error('HUBSPOT ERROR:');
        console.error(
            error.response?.data || error.message
        );

        res.status(500).send(
            'Unable to create the Book record in HubSpot: ' +
            JSON.stringify(error.response?.data || error.message)
        );
    }
});

// =====================================
// START THE SERVER
// =====================================

app.listen(3000, () => {
    console.log('Listening on http://localhost:3000');
});

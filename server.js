require('dotenv').config();

const crypto = require('crypto');
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const port = Number(process.env.PORT || 3000);
const SESSION_COOKIE = 'bookshop_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const AUTH_USERNAME = process.env.APP_USERNAME || 'bookshop';
const AUTH_PASSWORD = process.env.APP_PASSWORD || '112613';
const pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'book_manag',
    dateStrings: true,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const TABLES = {
    Authors: { table: 'authors', primaryKey: 'Author_ID', columns: { Author_ID: 'author_id', Author_Name: 'author_name', Country: 'country' }, required: ['Author_Name'] },
    Categories: { table: 'categories', primaryKey: 'Category_ID', columns: { Category_ID: 'category_id', Category_Name: 'category_name' }, required: ['Category_Name'] },
    Publishers: { table: 'publishers', primaryKey: 'Publisher_ID', columns: { Publisher_ID: 'publisher_id', Publisher_Name: 'publisher_name', Address: 'address' }, required: ['Publisher_Name'] },
    Books: { table: 'books', primaryKey: 'Book_ID', columns: { Book_ID: 'book_id', ISBN: 'isbn', Title: 'title', Author_ID: 'author_id', Category_ID: 'category_id', Publisher_ID: 'publisher_id', Price: 'selling_price', Cost_Price: 'cost_price', Stock_Qty: 'stock_quantity' }, required: ['Title', 'Price'] },
    Suppliers: { table: 'suppliers', primaryKey: 'Supplier_ID', columns: { Supplier_ID: 'supplier_id', Supplier_Name: 'supplier_name', Phone: 'phone', Email: 'email', Address: 'address' }, required: ['Supplier_Name'] },
    Purchases: { table: 'purchases', primaryKey: 'Purchase_ID', columns: { Purchase_ID: 'purchase_id', Supplier_ID: 'supplier_id', Purchase_Date: 'purchase_date', Total_Cost: 'total_cost' }, required: ['Supplier_ID', 'Purchase_Date', 'Total_Cost'] },
    Purchase_Details: { table: 'purchase_details', primaryKey: 'Purchase_Detail_ID', columns: { Purchase_Detail_ID: 'purchase_detail_id', Purchase_ID: 'purchase_id', Book_ID: 'book_id', Quantity: 'quantity', Cost_Price: 'cost_price' }, required: ['Purchase_ID', 'Book_ID', 'Quantity', 'Cost_Price'] },
    Customers: { table: 'customers', primaryKey: 'Customer_ID', columns: { Customer_ID: 'customer_id', Customer_Name: 'customer_name', Email: 'email', Phone: 'phone', Address: 'address' }, required: ['Customer_Name'] },
    Employees: { table: 'employees', primaryKey: 'Employee_ID', columns: { Employee_ID: 'employee_id', Employee_Name: 'employee_name', Phone: 'phone', Salary: 'salary' }, required: ['Employee_Name'] },
    Sales: { table: 'sales', primaryKey: 'Sale_ID', columns: { Sale_ID: 'sale_id', Customer_ID: 'customer_id', Employee_ID: 'employee_id', Sale_Date: 'sale_date', Total_Amount: 'total_amount' }, required: ['Sale_Date', 'Total_Amount'] },
    Sales_Details: { table: 'sales_details', primaryKey: 'Detail_ID', columns: { Detail_ID: 'detail_id', Sale_ID: 'sale_id', Book_ID: 'book_id', Quantity: 'quantity', Price: 'price', Subtotal: 'subtotal' }, required: ['Sale_ID', 'Book_ID', 'Quantity', 'Price', 'Subtotal'] },
    Payments: { table: 'payments', primaryKey: 'Payment_ID', columns: { Payment_ID: 'payment_id', Sale_ID: 'sale_id', Payment_Date: 'payment_date', Amount: 'amount', Payment_Method: 'payment_method', Payment_Status: 'payment_status' }, required: ['Sale_ID', 'Payment_Date', 'Amount'] }
};

app.use(express.json({ limit: '100kb' }));

function hashValue(value) {
    return crypto.createHash('sha256').update(String(value)).digest();
}

function constantTimeEquals(a, b) {
    return crypto.timingSafeEqual(hashValue(a), hashValue(b));
}

function parseCookies(cookieHeader = '') {
    const cookies = {};
    for (const part of cookieHeader.split(';')) {
        const eqIdx = part.indexOf('=');
        if (eqIdx === -1) continue;
        const key = part.slice(0, eqIdx).trim();
        const val = part.slice(eqIdx + 1).trim();
        if (key) cookies[key] = decodeURIComponent(val);
    }
    return cookies;
}

function createSessionToken(username) {
    const payload = Buffer.from(JSON.stringify({
        username,
        exp: Date.now() + SESSION_TTL_MS
    })).toString('base64url');
    const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    return `${payload}.${sig}`;
}

function verifySessionToken(token) {
    if (!token || typeof token !== 'string') return null;
    const dotIdx = token.indexOf('.');
    if (dotIdx === -1) return null;

    const payload = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    if (!constantTimeEquals(sig, expectedSig)) return null;

    try {
        const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!parsed || typeof parsed.username !== 'string' || typeof parsed.exp !== 'number') return null;
        if (parsed.exp <= Date.now()) return null;
        return parsed;
    } catch (_) {
        return null;
    }
}

function getSession(req) {
    const cookies = parseCookies(req.headers.cookie);
    return verifySessionToken(cookies[SESSION_COOKIE]);
}

function requireAuth(req, res, next) {
    const session = getSession(req);
    if (!session) {
        return res.status(401).json({ error: 'Authentication required.' });
    }
    req.user = session;
    return next();
}

app.get('/api/session', (req, res) => {
    const session = getSession(req);
    if (!session) {
        return res.json({ authenticated: false });
    }
    return res.json({ authenticated: true, username: session.username });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const validUser = constantTimeEquals(username.trim(), AUTH_USERNAME);
    const validPass = constantTimeEquals(password, AUTH_PASSWORD);
    if (!validUser || !validPass) {
        return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = createSessionToken(AUTH_USERNAME);
    res.setHeader(
        'Set-Cookie',
        `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
    );
    return res.json({ authenticated: true, username: AUTH_USERNAME });
});

app.post('/api/logout', (req, res) => {
    res.setHeader(
        'Set-Cookie',
        `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
    );
    return res.json({ authenticated: false });
});

app.use('/api/:table', requireAuth);

function getTableConfig(tableName) {
    return Object.prototype.hasOwnProperty.call(TABLES, tableName) ? TABLES[tableName] : null;
}

function quoteIdentifier(identifier) {
    return `\`${identifier}\``;
}

function selectColumns(config) {
    return Object.entries(config.columns)
        .map(([field, column]) => `${quoteIdentifier(column)} AS ${quoteIdentifier(field)}`)
        .join(', ');
}

function validateRecord(tableName, body, isUpdate) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { error: 'Request body must be a JSON object.' };
    }

    const config = getTableConfig(tableName);
    const allowedFields = Object.keys(config.columns).filter(field => field !== config.primaryKey);
    const record = {};

    for (const [field, value] of Object.entries(body)) {
        if (!allowedFields.includes(field)) {
            return { error: `Unknown field "${field}" for ${tableName}.` };
        }
        if (config.required.includes(field) && (value === null || value === '')) {
            return { error: `"${field}" cannot be empty.` };
        }
        if (value !== null && !['string', 'number'].includes(typeof value)) {
            return { error: `Invalid value for "${field}".` };
        }
        if (typeof value === 'number' && !Number.isFinite(value)) {
            return { error: `Invalid number for "${field}".` };
        }
        record[field] = value;
    }

    if (!isUpdate) {
        for (const field of config.required) {
            if (record[field] === undefined || record[field] === null || record[field] === '') {
                return { error: `"${field}" is required.` };
            }
        }
    } else if (Object.keys(record).length === 0) {
        return { error: 'At least one field is required.' };
    }

    return { record };
}

app.get('/api/:table', async (req, res, next) => {
    const config = getTableConfig(req.params.table);
    if (!config) return res.status(404).json({ error: 'Unknown table.' });

    try {
        const [rows] = await pool.query(
            `SELECT ${selectColumns(config)} FROM ${quoteIdentifier(config.table)} ORDER BY ${quoteIdentifier(config.columns[config.primaryKey])}`
        );
        res.json(rows);
    } catch (error) {
        next(error);
    }
});

app.post('/api/:table', async (req, res, next) => {
    const config = getTableConfig(req.params.table);
    if (!config) return res.status(404).json({ error: 'Unknown table.' });

    const { record, error } = validateRecord(req.params.table, req.body, false);
    if (error) return res.status(400).json({ error });

    try {
        const fields = Object.keys(record);
        const [result] = await pool.execute(
            `INSERT INTO ${quoteIdentifier(config.table)} (${fields.map(field => quoteIdentifier(config.columns[field])).join(', ')}) VALUES (${fields.map(() => '?').join(', ')})`,
            fields.map(field => record[field])
        );

        // Auto-reduce stock when a Sales_Details record is created
        if (req.params.table === 'Sales_Details' && record.Book_ID && record.Quantity) {
            await pool.execute(
                'UPDATE `books` SET `stock_quantity` = GREATEST(0, `stock_quantity` - ?) WHERE `book_id` = ?',
                [record.Quantity, record.Book_ID]
            );
        }

        const [rows] = await pool.execute(
            `SELECT ${selectColumns(config)} FROM ${quoteIdentifier(config.table)} WHERE ${quoteIdentifier(config.columns[config.primaryKey])} = ?`,
            [result.insertId]
        );
        res.status(201).json(rows[0]);
    } catch (error) {
        next(error);
    }
});

app.put('/api/:table/:id', async (req, res, next) => {
    const config = getTableConfig(req.params.table);
    if (!config) return res.status(404).json({ error: 'Unknown table.' });

    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Record ID must be a positive integer.' });
    }

    const { record, error } = validateRecord(req.params.table, req.body, true);
    if (error) return res.status(400).json({ error });

    try {
        const fields = Object.keys(record);
        const [result] = await pool.execute(
            `UPDATE ${quoteIdentifier(config.table)} SET ${fields.map(field => `${quoteIdentifier(config.columns[field])} = ?`).join(', ')} WHERE ${quoteIdentifier(config.columns[config.primaryKey])} = ?`,
            [...fields.map(field => record[field]), id]
        );
        if (result.affectedRows === 0) {
            const [rows] = await pool.execute(
                `SELECT 1 FROM ${quoteIdentifier(config.table)} WHERE ${quoteIdentifier(config.columns[config.primaryKey])} = ?`,
                [id]
            );
            if (rows.length === 0) return res.status(404).json({ error: 'Record not found.' });
        }

        const [rows] = await pool.execute(
            `SELECT ${selectColumns(config)} FROM ${quoteIdentifier(config.table)} WHERE ${quoteIdentifier(config.columns[config.primaryKey])} = ?`,
            [id]
        );
        res.json(rows[0]);
    } catch (error) {
        next(error);
    }
});

app.delete('/api/:table/:id', async (req, res, next) => {
    const config = getTableConfig(req.params.table);
    if (!config) return res.status(404).json({ error: 'Unknown table.' });

    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Record ID must be a positive integer.' });
    }

    try {
        const [result] = await pool.execute(
            `DELETE FROM ${quoteIdentifier(config.table)} WHERE ${quoteIdentifier(config.columns[config.primaryKey])} = ?`,
            [id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Record not found.' });
        res.status(204).end();
    } catch (error) {
        next(error);
    }
});

// Reports
app.get('/api/reports/revenue', requireAuth, async (req, res, next) => {
    const mode = req.query.mode === 'yearly' ? 'yearly' : 'monthly';
    const year = Number(req.query.year);
    if (mode === 'monthly' && (!Number.isInteger(year) || year < 2000 || year > 2100)) {
        return res.status(400).json({ error: 'A valid year is required for the monthly revenue report.' });
    }
    try {
        const query = mode === 'monthly'
            ? `SELECT YEAR(sale_date) AS year, MONTH(sale_date) AS month,
                      COUNT(*) AS total_sales, COALESCE(SUM(total_amount), 0) AS total_revenue
               FROM sales WHERE YEAR(sale_date) = ?
               GROUP BY YEAR(sale_date), MONTH(sale_date)
               ORDER BY YEAR(sale_date), MONTH(sale_date)`
            : `SELECT YEAR(sale_date) AS year, COUNT(*) AS total_sales,
                      COALESCE(SUM(total_amount), 0) AS total_revenue
               FROM sales GROUP BY YEAR(sale_date) ORDER BY YEAR(sale_date)`;
        const [rows] = mode === 'monthly'
            ? await pool.execute(query, [year])
            : await pool.query(query);
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/monthly-sales', requireAuth, async (req, res, next) => {
    const { year, month, book_id } = req.query;
    if (!year || !month) return res.status(400).json({ error: 'year and month are required.' });
    try {
        let query, params;
        if (book_id) {
            query = `SELECT b.book_id, b.title, SUM(sd.quantity) AS total_qty, SUM(sd.subtotal) AS total_revenue
                     FROM sales_details sd JOIN books b ON sd.book_id = b.book_id JOIN sales s ON sd.sale_id = s.sale_id
                     WHERE YEAR(s.sale_date) = ? AND MONTH(s.sale_date) = ? AND b.book_id = ?
                     GROUP BY b.book_id, b.title`;
            params = [year, month, book_id];
        } else {
            query = `SELECT b.book_id, b.title, SUM(sd.quantity) AS total_qty, SUM(sd.subtotal) AS total_revenue
                     FROM sales_details sd JOIN books b ON sd.book_id = b.book_id JOIN sales s ON sd.sale_id = s.sale_id
                     WHERE YEAR(s.sale_date) = ? AND MONTH(s.sale_date) = ?
                     GROUP BY b.book_id, b.title ORDER BY total_revenue DESC`;
            params = [year, month];
        }
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/customer-visits', requireAuth, async (req, res, next) => {
    const { customer_id, year, month } = req.query;
    if (!customer_id) return res.status(400).json({ error: 'customer_id is required.' });
    try {
        let query, params;
        if (month) {
            query = `SELECT c.customer_name, COUNT(s.sale_id) AS visits, YEAR(s.sale_date) AS year, MONTH(s.sale_date) AS month
                     FROM sales s JOIN customers c ON s.customer_id = c.customer_id
                     WHERE s.customer_id = ? AND YEAR(s.sale_date) = ? AND MONTH(s.sale_date) = ?
                     GROUP BY c.customer_name, year, month`;
            params = [customer_id, year, month];
        } else {
            query = `SELECT c.customer_name, COUNT(s.sale_id) AS visits, YEAR(s.sale_date) AS year
                     FROM sales s JOIN customers c ON s.customer_id = c.customer_id
                     WHERE s.customer_id = ? AND YEAR(s.sale_date) = ?
                     GROUP BY c.customer_name, year`;
            params = [customer_id, year];
        }
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/book-popularity', requireAuth, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT b.book_id, b.title, COALESCE(SUM(sd.quantity), 0) AS total_sold
             FROM books b LEFT JOIN sales_details sd ON b.book_id = sd.book_id
             GROUP BY b.book_id, b.title ORDER BY total_sold DESC`
        );
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/kpi', requireAuth, async (req, res, next) => {
    try {
        const [[rev]] = await pool.query('SELECT COALESCE(SUM(total_amount),0) AS total_revenue, COUNT(*) AS total_sales, MAX(YEAR(sale_date)) AS latest_sale_year FROM sales');
        const [[books]] = await pool.query('SELECT COALESCE(SUM(quantity),0) AS books_sold FROM sales_details');
        const [[custs]] = await pool.query('SELECT COUNT(DISTINCT customer_id) AS unique_customers FROM sales WHERE customer_id IS NOT NULL');
        res.json({ total_revenue: rev.total_revenue, total_sales: rev.total_sales, latest_sale_year: rev.latest_sale_year, books_sold: books.books_sold, unique_customers: custs.unique_customers });
    } catch (error) { next(error); }
});

app.get('/api/reports/top-customers', requireAuth, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT c.customer_id, c.customer_name, COUNT(s.sale_id) AS total_orders, SUM(s.total_amount) AS total_spent
             FROM sales s JOIN customers c ON s.customer_id = c.customer_id
             GROUP BY c.customer_id, c.customer_name ORDER BY total_spent DESC LIMIT 10`
        );
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/payment-methods', requireAuth, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT payment_method, COUNT(*) AS transactions, SUM(amount) AS total_amount
             FROM payments GROUP BY payment_method ORDER BY total_amount DESC`
        );
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/inventory', requireAuth, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT book_id, title, stock_quantity, selling_price, cost_price,
                    COALESCE(stock_quantity * cost_price, 0) AS stock_cost_value,
                    COALESCE(stock_quantity * selling_price, 0) AS stock_retail_value
             FROM books ORDER BY stock_quantity ASC, title ASC`
        );
        res.json(rows);
    } catch (error) { next(error); }
});

app.get('/api/reports/supplier-purchases', requireAuth, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT sup.supplier_id, sup.supplier_name,
                    COUNT(DISTINCT p.purchase_id) AS purchase_count,
                    COALESCE(SUM(pd.quantity), 0) AS books_purchased,
                    COALESCE(SUM(pd.quantity * pd.cost_price), 0) AS total_spent,
                    MAX(p.purchase_date) AS last_purchase_date
             FROM suppliers sup
             LEFT JOIN purchases p ON p.supplier_id = sup.supplier_id
             LEFT JOIN purchase_details pd ON pd.purchase_id = p.purchase_id
             GROUP BY sup.supplier_id, sup.supplier_name
             ORDER BY total_spent DESC, sup.supplier_name ASC`
        );
        res.json(rows);
    } catch (error) { next(error); }
});

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API route not found.' });
});

app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.use((error, req, res, next) => {
    console.error('Request failed:', error.message);
    if (res.headersSent) return next(error);
    res.status(500).json({ error: 'Database request failed. Check the server logs and database schema.' });
});

async function validateDatabaseSchema() {
    for (const [tableName, config] of Object.entries(TABLES)) {
        const [columns] = await pool.query(`SHOW COLUMNS FROM ${quoteIdentifier(config.table)}`);
        const existingFields = new Set(columns.map(column => column.Field));
        const missingFields = Object.values(config.columns).filter(field => !existingFields.has(field));
        if (missingFields.length > 0) {
            throw new Error(`Table "${tableName}" is missing expected columns: ${missingFields.join(', ')}`);
        }
    }
}

async function start() {
    try {
        await pool.query('SELECT 1');
        await validateDatabaseSchema();
        app.listen(port, process.env.HOST || '127.0.0.1', () => {
            console.log(`Book Shop Management is running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error(`Unable to connect to "${process.env.MYSQL_DATABASE || 'book_manag'}": ${error.message}`);
        await pool.end();
        process.exitCode = 1;
    }
}

start();

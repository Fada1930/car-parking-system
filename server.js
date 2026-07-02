const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const ExcelJS = require('exceljs');

const Car = require('./models/Car');
const carRoutes = require('./routes/carRoutes');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/car-parking-records';
const shouldSeedExcel = process.env.SEED_EXCEL === 'true' || process.env.SEED_EXCEL === '1';
const excelPath = process.env.EXCEL_FILE_PATH || 'C:/Users/HomePC/Desktop/Car Document Collections.xlsx';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', carRoutes);

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function seedFromExcel() {
  if (!shouldSeedExcel) {
    console.log('Skipping Excel seeding because SEED_EXCEL is not enabled.');
    return;
  }

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelPath);

    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      throw new Error('Excel worksheet not found');
    }

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        return;
      }

      const values = row.values.slice(1);
      if (!values || values.length === 0) {
        return;
      }

      const [no, location, timeValue, brand, model, color, registration, dateValue] = values;
      if (!location || !brand || !color || !registration || !dateValue) {
        return;
      }

      const time = timeValue instanceof Date
        ? timeValue.toISOString().slice(11, 16)
        : String(timeValue).trim();

      const date = dateValue instanceof Date
        ? dateValue.toISOString().slice(0, 10)
        : String(dateValue).trim();

      rows.push({
        no: Number(no),
        location: String(location).trim(),
        time,
        brand: String(brand).trim(),
        model: model ? String(model).trim() : '-',
        color: String(color).trim(),
        registration: String(registration).trim(),
        date
      });
    });

    await Car.deleteMany({});
    let importedCount = 0;

    for (const row of rows) {
      const existing = await Car.findOne({ registration: row.registration });
      if (existing) {
        continue;
      }

      await Car.create(row);
      importedCount += 1;
    }

    console.log(`Imported ${importedCount} car records from the Excel workbook.`);
  } catch (error) {
    console.error('Failed to seed records from Excel:', error.message);
  }
}

function startListening(portToUse) {
  const server = app.listen(portToUse, () => {
    console.log(`Server is running at http://localhost:${portToUse}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const fallbackPort = 3001;
      console.warn(`Port ${portToUse} is already in use. Trying ${fallbackPort} instead.`);
      startListening(fallbackPort);
      return;
    }

    console.error('Server failed to start:', error.message);
    process.exit(1);
  });
}

async function startServer() {
  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('MongoDB connected successfully.');
    await seedFromExcel();
    startListening(port);
  } catch (error) {
    console.error('MongoDB connection failed. Starting without database:', error.message);
    startListening(port);
  }
}

startServer();

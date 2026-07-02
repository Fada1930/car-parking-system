const express = require('express');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const Car = require('../models/Car');

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizePayload(payload) {
  return {
    location: payload.location?.trim(),
    time: payload.time?.trim(),
    brand: payload.brand?.trim(),
    model: payload.model?.trim() || '-',
    color: payload.color?.trim(),
    registration: payload.registration?.trim(),
    date: payload.date?.trim()
  };
}

async function findDuplicateRegistration(registration, excludeId = null) {
  const query = {
    registration: { $regex: `^${escapeRegex(registration)}$`, $options: 'i' }
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Car.findOne(query);
}

router.get('/cars', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const { search, location, brand, color } = req.query;
    const filters = {};

    if (search) {
      filters.$or = [
        { registration: { $regex: escapeRegex(search), $options: 'i' } },
        { location: { $regex: escapeRegex(search), $options: 'i' } },
        { brand: { $regex: escapeRegex(search), $options: 'i' } },
        { model: { $regex: escapeRegex(search), $options: 'i' } },
        { color: { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }

    if (location) {
      filters.location = { $regex: `^${escapeRegex(location)}$`, $options: 'i' };
    }

    if (brand) {
      filters.brand = { $regex: `^${escapeRegex(brand)}$`, $options: 'i' };
    }

    if (color) {
      filters.color = { $regex: `^${escapeRegex(color)}$`, $options: 'i' };
    }

    const cars = await Car.find(filters).sort({ no: 1 });
    return res.json(cars);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/cars/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ error: 'Car record not found' });
    }
    return res.json(car);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/cars', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const payload = normalizePayload(req.body);

    if (!payload.location || !payload.time || !payload.brand || !payload.color || !payload.registration || !payload.date) {
      return res.status(400).json({ error: 'Please fill all required fields' });
    }

    const existing = await findDuplicateRegistration(payload.registration);
    if (existing) {
      return res.status(409).json({ error: 'Registration number already exists' });
    }

    const latestCar = await Car.findOne({}, {}, { sort: { no: -1 } });
    const newCar = new Car({
      ...payload,
      no: latestCar ? latestCar.no + 1 : 1,
      model: payload.model || '-'
    });

    await newCar.save();
    return res.status(201).json(newCar);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
});

router.put('/cars/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const payload = normalizePayload(req.body);
    if (!payload.location || !payload.time || !payload.brand || !payload.color || !payload.registration || !payload.date) {
      return res.status(400).json({ error: 'Please fill all required fields' });
    }

    const existing = await findDuplicateRegistration(payload.registration, req.params.id);
    if (existing) {
      return res.status(409).json({ error: 'Registration number already exists' });
    }

    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      { ...payload, model: payload.model || '-' },
      { new: true, runValidators: true }
    );

    if (!updatedCar) {
      return res.status(404).json({ error: 'Car record not found' });
    }

    return res.json(updatedCar);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/cars/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const deletedCar = await Car.findByIdAndDelete(req.params.id);
    if (!deletedCar) {
      return res.status(404).json({ error: 'Car record not found' });
    }

    return res.json({ message: 'Car record deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/export', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const cars = await Car.find().sort({ no: 1 });
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Car Parking Records');

    worksheet.columns = [
      { header: 'No.', key: 'no', width: 10 },
      { header: 'Location', key: 'location', width: 18 },
      { header: 'Time', key: 'time', width: 13 },
      { header: 'Brand', key: 'brand', width: 18 },
      { header: 'Model', key: 'model', width: 18 },
      { header: 'Color', key: 'color', width: 16 },
      { header: 'Registration No.', key: 'registration', width: 24 },
      { header: 'Date', key: 'date', width: 16 }
    ];

    worksheet.addRows(cars.map((car) => ({
      no: car.no,
      location: car.location,
      time: car.time,
      brand: car.brand,
      model: car.model || '-',
      color: car.color,
      registration: car.registration,
      date: car.date
    })));

    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF6C63FF' }
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.alignment = { vertical: 'middle' };
      }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=car-parking-records.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const cars = await Car.find();
    const locations = [...new Set(cars.map((car) => car.location).filter(Boolean))];
    const brands = [...new Set(cars.map((car) => car.brand).filter(Boolean))];
    const colors = [...new Set(cars.map((car) => car.color).filter(Boolean))];

    return res.json({
      total: cars.length,
      locations: locations.length,
      brands: brands.length,
      colors: colors.length
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/locations', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database unavailable' });
    }

    const locations = await Car.distinct('location');
    return res.json(locations.sort());
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;

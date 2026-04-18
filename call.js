const express = require('express');
const axios = require('axios');

const app = express();

// 🔥 Hardcoded values
const ORIGIN = "SXB";
const DESTINATION = "JFK";
const DATE = "2026-04-18";
const PRODUCT = "R21";

app.get('/schedule', async (req, res) => {
  try {
    const response = await axios.get(
      'https://www.afklcargo.com/mycargo/api/schedules',
      {
        params: {
          departureStation: ORIGIN,
          arrivalStation: DESTINATION,
          displayOnlyCargoFlights: false,
          originDate: DATE,
          sfProducts: PRODUCT
        },
        headers: {
          "User-Agent": "Mozilla/5.0",
          "Accept": "application/json",
          "Referer": "https://www.afklcargo.com/mycargo/schedule/request",
          "Origin": "https://www.afklcargo.com"
        }
      }
    );

    res.json({
      success: true,
      input: {
        origin: ORIGIN,
        destination: DESTINATION,
        date: DATE,
        product: PRODUCT
      },
      data: response.data
    });

  } catch (error) {
    console.error(error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch schedule",
      error: error.response?.status
    });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000/schedule");
});
const filamentDensity = {
  pla: 3.0,
  petg: 3.2,
  abs: 3.0,
  tpu: 3.4
};

const printerPower = {
  ender3: 120,
  prusa: 150,
  bambu: 250
};

// Load saved values
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(null, (data) => {
    Object.keys(data).forEach(key => {
      const el = document.getElementById(key);
      if (el) el.value = data[key];
    });
  });
});

document.getElementById("calc").addEventListener("click", () => {
  const filament = filamentEl("filament");
  const length = num("length");
  const price = num("price");
  const printer = filamentEl("printer");
  const customWatts = num("customWatts");
  const hours = num("hours");
  const unitCost = num("unitCost");
  const waste = num("waste");
  const margin = num("margin");

  // Save data
  chrome.storage.local.set({
    filament, length, price, printer, customWatts, hours, unitCost, waste, margin
  });

  if (!length || !price || !hours || !unitCost) {
    alert("Please fill all required fields");
    return;
  }

  // Filament calculation
  let weight = length * filamentDensity[filament];
  weight += weight * (waste / 100);

  const filamentCost = (weight / 1000) * price;

  // Electricity calculation
  const watts = printer === "custom" ? customWatts : printerPower[printer];
  const units = (watts * hours) / 1000;
  const electricityCost = units * unitCost;

  const baseCost = filamentCost + electricityCost;
  const sellingPrice = baseCost + (baseCost * margin / 100);

  document.getElementById("result").innerHTML = `
    <b>Filament</b><br>
    Used: ${weight.toFixed(2)} g<br>
    Cost: ₹${filamentCost.toFixed(2)}<br><br>

    <b>Electricity</b><br>
    Used: ${units.toFixed(2)} kWh<br>
    Cost: ₹${electricityCost.toFixed(2)}<br><br>

    <b>Total</b><br>
    Base Cost: ₹${baseCost.toFixed(2)}<br>
    Selling Price: ₹${sellingPrice.toFixed(2)}
  `;
});

function num(id) {
  return Number(document.getElementById(id).value);
}

function filamentEl(id) {
  return document.getElementById(id).value;
}

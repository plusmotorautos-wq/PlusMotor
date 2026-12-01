import test from 'node:test';
import assert from 'node:assert/strict';
import { simulatePurchase } from '../src/domain/purchase-simulator.mjs';

const cases = [
  {
    "name": "escenario favorable",
    "input": {
      "purchasePrice": 3500000,
      "expectedSalePrice": 5000000,
      "preparationCost": 200000,
      "transferCost": 100000,
      "logisticsCost": 50000,
      "sellingCost": 50000,
      "contingency": 100000,
      "targetMarginBps": 1500
    },
    "checks": {
      "extraCosts": 500000,
      "totalCost": 4000000,
      "profit": 1000000,
      "targetProfit": 750000,
      "maximumPurchasePrice": 3750000,
      "meetsTarget": true,
      "purchasePriceHeadroom": 250000,
      "marginPercent": 20,
      "returnOnCostPercent": 25
    }
  },
  {
    "name": "compra sobre el límite",
    "input": {
      "purchasePrice": 4000000,
      "expectedSalePrice": 5000000,
      "preparationCost": 500000,
      "targetMarginBps": 1500
    },
    "checks": {
      "profit": 500000,
      "maximumPurchasePrice": 3750000,
      "meetsTarget": false,
      "purchasePriceHeadroom": -250000
    }
  },
  {
    "name": "escenario inviable incluso gratis",
    "input": {
      "purchasePrice": 0,
      "expectedSalePrice": 100,
      "preparationCost": 101,
      "targetMarginBps": 0
    },
    "checks": {
      "maximumPurchasePrice": 0,
      "targetFeasibleAtZeroPurchase": false,
      "meetsTarget": false
    }
  },
  {
    "name": "redondeo conservador",
    "input": {
      "purchasePrice": 0,
      "expectedSalePrice": 101,
      "targetMarginBps": 1500
    },
    "checks": {
      "targetProfit": 16,
      "maximumPurchasePrice": 85,
      "returnOnCostPercent": null
    }
  },
  {
    "name": "impuesto manual y pérdida",
    "input": {
      "purchasePrice": 4500000,
      "expectedSalePrice": 5000000,
      "taxCost": 600000
    },
    "checks": {
      "profit": -100000,
      "marginPercent": -2,
      "meetsTarget": false
    }
  },
  {
    "name": "límite exacto",
    "input": {
      "purchasePrice": 3750000,
      "expectedSalePrice": 5000000,
      "preparationCost": 500000
    },
    "checks": {
      "meetsTarget": true,
      "purchasePriceHeadroom": 0,
      "profit": 750000,
      "marginPercent": 15
    }
  }
];
for (const {name,input,checks} of cases) {
  test(name, () => { const result = simulatePurchase(input); for (const [k,v] of Object.entries(checks)) assert.equal(result[k],v,k); });
}
const invalid = [
  {
    "purchasePrice": -1,
    "expectedSalePrice": 100
  },
  {
    "purchasePrice": 100,
    "expectedSalePrice": 0
  },
  {
    "purchasePrice": 100,
    "expectedSalePrice": 200,
    "targetMarginBps": 10001
  },
  {
    "purchasePrice": 100.5,
    "expectedSalePrice": 200
  },
  {
    "purchasePrice": 9007199254740991,
    "expectedSalePrice": 200,
    "preparationCost": 1
  },
  {
    "purchasePrice": 100,
    "expectedSalePrice": 200,
    "preparationCost": "1"
  }
];
invalid.forEach((input,i) => test('rechaza entrada inválida ' + (i+1), () => assert.throws(() => simulatePurchase(input),RangeError)));

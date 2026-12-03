/** Modelo provisional de compra propia. CLP enteros; margen sobre precio de venta, no sobre costo. No incluye tratamiento tributario automático. Revisar reglas contra Kaizen Autos antes de uso operativo. */
export function simulatePurchase(input) {
  const { purchasePrice, expectedSalePrice, preparationCost = 0, transferCost = 0, logisticsCost = 0, sellingCost = 0, taxCost = 0, contingency = 0, targetMarginBps = 1500, targetBasis = 'sale_margin' } = input;
  if (!['sale_margin','return_on_cost'].includes(targetBasis)) throw new RangeError('Base de objetivo inválida');
  const values = { purchasePrice, expectedSalePrice, preparationCost, transferCost, logisticsCost, sellingCost, taxCost, contingency, targetMarginBps };
  for (const [name, value] of Object.entries(values)) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name}: debe ser un entero no negativo`);
  }
  if (expectedSalePrice === 0 || targetMarginBps > 10000) throw new RangeError("Precio de venta debe ser positivo y margen objetivo entre 0 y 10000 puntos base");
  const extraCosts = preparationCost + transferCost + logisticsCost + sellingCost + taxCost + contingency;
  const totalCost = purchasePrice + extraCosts;
  if (!Number.isSafeInteger(totalCost)) throw new RangeError("Costo total fuera de rango seguro");
  const maxTotalCost = targetBasis === 'return_on_cost'
    ? Number(BigInt(expectedSalePrice) * 10000n / (10000n + BigInt(targetMarginBps)))
    : expectedSalePrice - Number((BigInt(expectedSalePrice) * BigInt(targetMarginBps) + 9999n) / 10000n);
  const targetProfit = targetBasis === 'return_on_cost' ? Number((BigInt(totalCost) * BigInt(targetMarginBps) + 9999n) / 10000n) : expectedSalePrice - maxTotalCost;
  const profit = expectedSalePrice - totalCost;
  const maximumPurchasePrice = maxTotalCost - extraCosts;
  return {
    extraCosts, totalCost, targetProfit, profit, targetBasis,
    marginPercent: profit / expectedSalePrice * 100,
    returnOnCostPercent: totalCost > 0 ? profit / totalCost * 100 : null,
    maximumPurchasePrice: Math.max(0, maximumPurchasePrice),
    targetFeasibleAtZeroPurchase: maximumPurchasePrice >= 0,
    meetsTarget: totalCost <= maxTotalCost && (targetBasis !== 'return_on_cost' || totalCost > 0),
    purchasePriceHeadroom: maximumPurchasePrice - purchasePrice,
  };
}

import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, TrendingUp, FileText } from 'lucide-react';

const InvestmentCalculator = () => {
  const [initialInvestment, setInitialInvestment] = useState(1000); // in thousands
  const [cashFlows, setCashFlows] = useState([0, 0, 0, 0, 0]); // in thousands
  const [salePrice, setSalePrice] = useState(0); // in thousands
  const [results, setResults] = useState({
    yearlyIRR: [0, 0, 0, 0, 0],
    yearlyMOIC: [0, 0, 0, 0, 0],
    overallIRR: 0,
    overallMOIC: 0,
    totalCashReturned: 0
  });

  // IRR calculation using Newton-Raphson method
  const calculateIRR = (cashFlows, guess = 0.1, maxIterations = 100) => {
    let rate = guess;
    
    for (let i = 0; i < maxIterations; i++) {
      let npv = 0;
      let dnpv = 0;
      
      for (let j = 0; j < cashFlows.length; j++) {
        const power = Math.pow(1 + rate, j);
        npv += cashFlows[j] / power;
        dnpv -= (j * cashFlows[j]) / (power * (1 + rate));
      }
      
      const newRate = rate - npv / dnpv;
      
      if (Math.abs(newRate - rate) < 0.000001) {
        return newRate;
      }
      
      rate = newRate;
    }
    
    return rate;
  };

  // Calculate MOIC
  const calculateMOIC = (investment, returns) => {
    const totalReturns = returns.reduce((sum, val) => sum + val, 0);
    return totalReturns / investment;
  };

  // Update calculations whenever inputs change
  useEffect(() => {
    // Add sale price to final year cash flow
    const adjustedCashFlows = [...cashFlows];
    adjustedCashFlows[4] = (cashFlows[4] || 0) + (salePrice || 0);
    
    const yearlyIRR = [];
    const yearlyMOIC = [];
    
    // Calculate yearly IRR and MOIC (cumulative)
    for (let i = 0; i < 5; i++) {
      const currentCashFlows = [-initialInvestment, ...adjustedCashFlows.slice(0, i + 1)];
      const currentReturns = adjustedCashFlows.slice(0, i + 1);
      
      // Only calculate if there are positive cash flows
      const totalReturns = currentReturns.reduce((sum, val) => sum + val, 0);
      
      if (totalReturns > 0) {
        const irr = calculateIRR(currentCashFlows) * 100;
        const moic = calculateMOIC(initialInvestment, currentReturns);
        
        yearlyIRR.push(isFinite(irr) ? irr : 0);
        yearlyMOIC.push(isFinite(moic) ? moic : 0);
      } else {
        yearlyIRR.push(0);
        yearlyMOIC.push(0);
      }
    }

    // Overall calculations
    const allCashFlows = [-initialInvestment, ...adjustedCashFlows];
    const totalCashReturned = adjustedCashFlows.reduce((sum, val) => sum + val, 0);
    const overallIRR = totalCashReturned > 0 ? calculateIRR(allCashFlows) * 100 : 0;
    const overallMOIC = calculateMOIC(initialInvestment, adjustedCashFlows);

    setResults({
      yearlyIRR,
      yearlyMOIC,
      overallIRR: isFinite(overallIRR) ? overallIRR : 0,
      overallMOIC: isFinite(overallMOIC) ? overallMOIC : 0,
      totalCashReturned,
      adjustedCashFlows
    });
  }, [initialInvestment, cashFlows, salePrice]);

  const handleCashFlowChange = (index, value) => {
    const newCashFlows = [...cashFlows];
    newCashFlows[index] = parseFloat(value) || 0;
    setCashFlows(newCashFlows);
  };

  const formatCurrency = (amountInThousands) => {
    const amount = amountInThousands * 1000; // Convert thousands to actual amount
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (number) => {
    return new Intl.NumberFormat('en-US').format(number);
  };

  const formatPercentage = (percentage) => {
    return `${percentage.toFixed(1)}%`;
  };

  const formatMultiple = (multiple) => {
    return `${multiple.toFixed(2)}x`;
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
          <div className="flex items-center gap-3">
            <Calculator className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Investment Deal Calculator</h1>
              <p className="text-blue-100">Calculate IRR and MOIC for 5-year investment periods</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Input Section */}
          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Initial Investment */}
            <div className="bg-slate-50 p-6 rounded-lg border">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-slate-800">Initial Investment</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">(in thousands)</p>
              <input
                type="number"
                value={initialInvestment}
                onChange={(e) => setInitialInvestment(parseFloat(e.target.value) || 0)}
                className="w-full p-3 border border-slate-300 rounded-lg text-lg font-medium"
                placeholder="e.g., 1000 for $1M"
              />
            </div>

            {/* Sale Price */}
            <div className="bg-slate-50 p-6 rounded-lg border">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-semibold text-slate-800">Exit/Sale Price</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">(in thousands, added to Year 5)</p>
              <input
                type="number"
                value={salePrice}
                onChange={(e) => setSalePrice(parseFloat(e.target.value) || 0)}
                className="w-full p-3 border border-slate-300 rounded-lg text-lg font-medium"
                placeholder="e.g., 5000 for $5M"
              />
            </div>

            {/* Cash Flows */}
            <div className="bg-slate-50 p-6 rounded-lg border">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-slate-800">Annual Cash Flows</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">(in thousands, excludes sale)</p>
              <div className="space-y-3">
                {cashFlows.map((flow, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-600 w-16">Year {index + 1}:</span>
                    <input
                      type="number"
                      value={flow}
                      onChange={(e) => handleCashFlowChange(index, e.target.value)}
                      className="flex-1 p-2 border border-slate-300 rounded-lg"
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-lg border-2 border-blue-200 mb-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-800">Investment Analysis Results</h2>
            </div>

            {/* Overall Results */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg border border-blue-200 text-center">
                <h4 className="text-sm font-medium text-slate-600 mb-1">5-Year IRR</h4>
                <p className="text-2xl font-bold text-blue-600">{formatPercentage(results.overallIRR)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200 text-center">
                <h4 className="text-sm font-medium text-slate-600 mb-1">5-Year MOIC</h4>
                <p className="text-2xl font-bold text-green-600">{formatMultiple(results.overallMOIC)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-purple-200 text-center">
                <h4 className="text-sm font-medium text-slate-600 mb-1">Total Cash Returned</h4>
                <p className="text-xl font-bold text-purple-600">{formatCurrency(results.totalCashReturned)}</p>
              </div>
            </div>

            {/* Yearly Breakdown */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 p-3 border-b">
                <h3 className="font-semibold text-slate-800">Year-by-Year Analysis (Cumulative)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left p-3 font-semibold text-slate-700">Year</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Cash Flow</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Cumulative IRR</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Cumulative MOIC</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Total Returns</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashFlows.map((flow, index) => {
                      const actualCashFlow = index === 4 ? flow + (salePrice || 0) : flow;
                      const cumulativeReturns = results.adjustedCashFlows ? 
                        results.adjustedCashFlows.slice(0, index + 1).reduce((sum, val) => sum + val, 0) : 0;
                      
                      return (
                        <tr key={index} className="border-t border-slate-100 hover:bg-slate-50">
                          <td className="p-3 font-medium">Year {index + 1}</td>
                          <td className="p-3 text-right font-medium">
                            {formatCurrency(actualCashFlow)}
                            {index === 4 && salePrice > 0 && (
                              <div className="text-xs text-slate-500">
                                (includes ${formatNumber(salePrice)}k sale)
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-right font-bold text-blue-600">
                            {formatPercentage(results.yearlyIRR[index])}
                          </td>
                          <td className="p-3 text-right font-bold text-green-600">
                            {formatMultiple(results.yearlyMOIC[index])}
                          </td>
                          <td className="p-3 text-right font-medium">
                            {formatCurrency(cumulativeReturns)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Key Metrics Explanation */}
          <div className="bg-slate-100 p-4 rounded-lg border">
            <h3 className="font-semibold text-slate-800 mb-2">Key Metrics</h3>
            <div className="text-sm text-slate-600 space-y-1">
              <p><strong>IRR (Internal Rate of Return):</strong> The annualized rate of return that makes the net present value equal to zero</p>
              <p><strong>MOIC (Multiple on Invested Capital):</strong> Total cash returned divided by initial investment</p>
              <p><strong>Cash Flows:</strong> Annual distributions, dividends, or other cash returns during the holding period (excludes the final sale/exit price)</p>
              <p><strong>Exit/Sale Price:</strong> The final sale or exit value, automatically added to Year 5 cash flows</p>
              <p><strong>Note:</strong> All inputs are in thousands (e.g., enter 1000 for $1,000,000). Cumulative calculations show returns from the beginning through each respective year</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentCalculator;
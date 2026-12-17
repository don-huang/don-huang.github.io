---
title: "MAFS 6010H · Quantitative Investment Systems"
type: mafs6010h
url: /mafs6010h/
date: '2026-12-18T00:00:00+08:00'
event: HKUST MSc in Financial Mathematics
location: Winter 2026–27
summary: "Data, AI, Portfolio Engineering and Execution. Course site with weekly materials, announcements, class schedule and assessment details."
syllabus: /20261218/MAFS6010H_Syllabus_2026-27.pdf

# Hong Kong local time. The website groups lectures by Sunday–Saturday.
sessions:
  - {week: 1, date: '2026-12-20', start: '12:30', end: '16:10', title: Lecture 1, room: Rm LG4101}
  - {week: 1, date: '2026-12-23', start: '19:00', end: '21:00', title: Lecture 2, room: Rm 2306}
  - {week: 2, date: '2026-12-30', start: '19:00', end: '21:00', title: Lecture 3, room: Rm 2306}
  - {week: 2, date: '2027-01-02', start: '12:30', end: '16:10', title: Lecture 4, room: Rm 2464}
  - {week: 3, date: '2027-01-06', start: '19:00', end: '21:00', title: Lecture 5, room: Rm 2464}
  - {week: 3, date: '2027-01-09', start: '12:30', end: '16:10', title: Lecture 6, room: Rm 2464}
  - {week: 4, date: '2027-01-13', start: '19:00', end: '21:00', title: Lecture 7, room: Rm 2464}
  - {week: 4, date: '2027-01-16', start: '12:30', end: '16:10', title: Lecture 8, room: Rm 2464}
  - {week: 5, date: '2027-01-20', start: '19:00', end: '21:00', title: Lecture 9, room: Rm 2464}
  - {week: 5, date: '2027-01-23', start: '12:30', end: '16:10', title: Lecture 10, room: Rm 2464}
  - {week: 6, date: '2027-01-27', start: '19:00', end: '21:00', title: Written examination, room: Rm 2464, weight: 40}
  - {week: 6, date: '2027-01-30', start: '12:30', end: '16:10', title: Lecture 11, room: Rm 2464}
  - {date: '2027-02-14', start: '12:30', end: '15:20', title: Final presentation, room: Venue to be confirmed, weight: 50, component: Final project and presentation}

topics:
  - title: Financial Data and Backtesting
    text: Build a backtest using only information available at each decision date. Account for changes in the investment universe, look-ahead bias and survivorship bias.
  - title: Portfolio Risk Modelling and Forecasting
    text: Estimate covariance matrices using shrinkage and factor models, including the Barra risk model, and use them to manage portfolio risk.
  - title: Investment Factors and Return Forecasting
    text: Connect investment factors to economic intuition, combine signals and measure their predictive power.
  - title: Out-of-Sample Validation
    text: Test whether a strategy adds economic value on new data. Account for overfitting, statistical significance and multiple testing.
  - title: Portfolio Construction and Optimisation
    text: Turn forecasts into portfolio weights using mean-variance optimisation. Explore estimation uncertainty, investment constraints, benchmarks and risk budgets.
  - title: Portfolio Rebalancing and Trade Execution
    text: Decide when to rebalance and how to execute trades given turnover, transaction costs and market impact.
  - title: Machine Learning in Quantitative Investment
    text: Compare regularisation and tree-based methods for modelling nonlinear relationships. Test whether more accurate predictions improve portfolio performance.
  - title: Large Language Models (LLMs) and Quantitative Investment
    text: Extract signals from financial documents and investigate how AI can help researchers find new factors.
  - title: Capstone Case Study — Buffett’s Alpha
    text: Translate Warren Buffett and Charlie Munger’s investment principles into quantitative factors. How much of Berkshire Hathaway’s historical performance can systematic strategies explain?
---
How much of a forecasting advantage survives trading costs and portfolio constraints? In this course you will design a backtest, estimate returns and risk, turn forecasts into trades and evaluate net performance against a benchmark.

The Python exercises use historical returns from 12 US industry portfolios. You will build momentum and short-term reversal signals, compare portfolio construction methods and measure the cost of rebalancing.

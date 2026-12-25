// Usage: https://www.chartjs.org/
import "./chartjs.scss";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

window.Chart = Chart;

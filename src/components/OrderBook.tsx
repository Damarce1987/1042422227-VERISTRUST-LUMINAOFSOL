import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Order {
  price: number;
  amount: number;
}

export const OrderBook: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 400;
    const height = 300;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    // Initial mock data
    const generateData = () => {
      const bids = Array.from({ length: 10 }, (_, i) => ({ price: 0.0050 - i * 0.0001, amount: Math.random() * 10000 }));
      const asks = Array.from({ length: 10 }, (_, i) => ({ price: 0.0051 + i * 0.0001, amount: Math.random() * 10000 }));
      return { bids, asks };
    };

    const render = () => {
      const { bids, asks } = generateData();
      const allOrders = [...bids, ...asks];
      const maxPrice = d3.max(allOrders, d => d.price) || 0;
      const minPrice = d3.min(allOrders, d => d.price) || 0;
      const maxAmount = d3.max(allOrders, d => d.amount) || 10000;

      const xScale = d3.scaleLinear().domain([0, maxAmount]).range([0, width / 2]);
      const yScale = d3.scaleLinear().domain([minPrice, maxPrice]).range([height, 0]);

      svg.selectAll('*').remove();

      // Draw Bids
      svg.selectAll('.bid')
        .data(bids)
        .enter()
        .append('rect')
        .attr('class', 'bid')
        .attr('x', d => (width / 2) - xScale(d.amount))
        .attr('y', d => yScale(d.price))
        .attr('width', d => xScale(d.amount))
        .attr('height', 15)
        .attr('fill', '#10b981')
        .attr('opacity', 0.6);

      // Draw Asks
      svg.selectAll('.ask')
        .data(asks)
        .enter()
        .append('rect')
        .attr('class', 'ask')
        .attr('x', width / 2)
        .attr('y', d => yScale(d.price))
        .attr('width', d => xScale(d.amount))
        .attr('height', 15)
        .attr('fill', '#f43f5e')
        .attr('opacity', 0.6);

      // Best Spread
      const bestBid = d3.max(bids, d => d.price) || 0;
      const bestAsk = d3.min(asks, d => d.price) || 0;
      const spread = bestAsk - bestBid;

      svg.append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-size', '12px')
        .attr('font-family', 'monospace')
        .text(`Spread: ${spread.toFixed(4)}`);
    };

    render();
    const interval = setInterval(render, 3000); // Simulate real-time updates
    return () => clearInterval(interval);
  }, []);

  return <svg ref={svgRef} className="w-full h-full" />;
};

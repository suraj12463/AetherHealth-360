import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface PathwayLink {
  source: string;
  target: string;
  type: string;
  confidence?: number;
}

interface PathwayGraphProps {
  links: PathwayLink[];
}

export function PathwayGraph({ links }: PathwayGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || links.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Clear old svg
    d3.select(containerRef.current).select("svg").remove();

    const svg = d3.select(containerRef.current)
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    // Extract nodes from links
    const nodesMap = new Map();
    links.forEach(l => {
      if (!nodesMap.has(l.source)) nodesMap.set(l.source, { id: l.source });
      if (!nodesMap.has(l.target)) nodesMap.set(l.target, { id: l.target });
    });
    const nodes = Array.from(nodesMap.values());
    const validLinks = links.map(l => ({ source: l.source, target: l.target, type: l.type, confidence: l.confidence }));

    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(validLinks).id((d: any) => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    // Defs for arrows
    svg.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#64748b");

    const link = svg.append("g")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(validLinks)
      .join("line")
      .attr("stroke", (d) => {
        if (d.type.includes('inhibit')) return '#ef4444'; // red
        if (d.type.includes('induce')) return '#3b82f6'; // blue
        return '#64748b'; // generic gray
      })
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#arrowhead)");

    const linkLabel = svg.append("g")
      .selectAll("text")
      .data(validLinks)
      .join("text")
      .attr("font-size", "10px")
      .attr("fill", "#94a3b8")
      .attr("font-family", "monospace")
      .text(d => d.type + (d.confidence ? ` (Conf: ${(d.confidence * 100).toFixed(0)}%)` : ''));

    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    node.append("circle")
      .attr("r", 20)
      .attr("fill", "#0f172a")
      .attr("stroke", "#10b981")
      .attr("stroke-width", 2);

    node.append("text")
      .attr("dy", 35)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .attr("fill", "#cbd5e1")
      .attr("font-family", "sans-serif")
      .text((d: any) => d.id);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabel
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2 - 5);

      node
        .attr("transform", (d: any) => `translate(${Math.max(20, Math.min(width - 20, d.x))},${Math.max(20, Math.min(height - 20, d.y))})`);
    });

    // Reheat
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    
    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }
    
    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [links]);

  return (
    <div ref={containerRef} className="w-full h-full" />
  );
}

// Read the JSON-LD @graph that head/seo.html writes into a page.

export const graph = html => {
  const scripts = [...html.matchAll(/<script type="?application\/ld\+json"?>(.*?)<\/script>/gs)];
  if (scripts.length !== 1) throw new Error(`Expected one JSON-LD script, found ${scripts.length}`);
  return JSON.parse(scripts[0][1])['@graph'];
};

// A value with each reference ({"@id": ...} alone) to a node of the graph replaced by that node, one level deep.
const resolve = (nodes, value) => {
  if (Array.isArray(value)) return value.map(item => resolve(nodes, item));
  if (value && typeof value === 'object' && Object.keys(value).length === 1 && value['@id']) {
    return nodes.find(node => node['@id'] === value['@id']) ?? value;
  }
  return value;
};

const resolved = (nodes, node) => node && Object.fromEntries(Object.entries(node).map(([key, value]) => [key, resolve(nodes, value)]));

// The first node of a type, with its references resolved.
export const node = (html, type) => {
  const nodes = graph(html);
  return resolved(nodes, nodes.find(item => item['@type'] === type));
};

// The node of the page itself: its @id is its URL.
export const page = html => {
  const nodes = graph(html);
  return resolved(nodes, nodes.find(item => item['@id'] === item.url && item['@type'] !== 'WebSite'));
};

// The main entity: the BlogPosting of a post, else the node of the page.
export const main = html => node(html, 'BlogPosting') ?? page(html);

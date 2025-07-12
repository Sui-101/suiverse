export interface TopicNode {
  id: string;
  label: string;
  title: string;
  shortDesc: string;
  longDesc: string;

  toc?: { name: string; link: string }[];
  logoUrl: string;
  difficulty: number;

  pos?: [number, number, number];
}

export interface TopicLink {
  source: string;
  target: string;
}

export interface TopicGraph {
  nodes: TopicNode[];
  links: TopicLink[];
}

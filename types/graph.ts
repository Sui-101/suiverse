export interface TopicNode {
  id: string;
  label: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  /**
   * Optional table of contents links for documentation.
   */
  toc?: { name: string; link: string }[];
  logoUrl: string;
  difficulty: number;
  /**
   * Initial position is optional; a force layout is computed at runtime.
   */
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

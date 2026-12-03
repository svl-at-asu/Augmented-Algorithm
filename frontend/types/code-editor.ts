export interface File {
  name: string;
  key: string;
  content: string;
  resultId?: number;
  sourceRegion?: { x: number; y: number; width: number; height: number };
  imageId?: number; // not a page id but id of pseudocode image.
}

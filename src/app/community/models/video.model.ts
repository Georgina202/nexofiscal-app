export interface CommunityVideo {
  id: string;
  nombre: string;
  codigo_youtube: string;
  url: string;
  embed: string;
  miniatura: string;
}

export interface VideoListResponse {
  ok: boolean;
  videos: CommunityVideo[];
}

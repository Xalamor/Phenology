import { apiRequest } from "./http";

export type ReferenceCategory = {
  slug: string;
  name: string;
  icon: string;
};

export type ReferencePhenotype = {
  slug: string;
  name: string;
  categorySlug: string;
};

export type ReferenceDistrict = {
  id: number;
  name: string;
};

export type ReferenceSeason = {
  slug: string;
  name: string;
};

export type ReferenceCatalogDto = {
  seasons: ReferenceSeason[];
  categories: ReferenceCategory[];
  phenotypes: ReferencePhenotype[];
  districts: ReferenceDistrict[];
};

export async function getReferenceCatalog(): Promise<ReferenceCatalogDto> {
  return await apiRequest<ReferenceCatalogDto>("/reference/catalog", {
    method: "GET",
  });
}

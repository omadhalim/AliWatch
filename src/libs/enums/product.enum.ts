export enum ProductStatus {
  PAUSE = "PAUSE",
  PROCESS = "PROCESS",
  DELETE = "DELETE",
}

/** Watch category (kept as "collection" so the API matches Burak's) */
export enum ProductCollection {
  DIVER = "DIVER",
  CHRONOGRAPH = "CHRONOGRAPH",
  DRESS = "DRESS",
  GMT = "GMT",
  PILOT = "PILOT",
  SPORT = "SPORT",
}

export enum ProductBrand {
  ROLEX = "ROLEX",
  OMEGA = "OMEGA",
  PATEK_PHILIPPE = "PATEK_PHILIPPE",
  AUDEMARS_PIGUET = "AUDEMARS_PIGUET",
  CARTIER = "CARTIER",
  TUDOR = "TUDOR",
  IWC = "IWC",
  BREITLING = "BREITLING",
  TAG_HEUER = "TAG_HEUER",
  SEIKO = "SEIKO",
}

export enum ProductMaterial {
  STEEL = "STEEL",
  GOLD = "GOLD",
  ROSE_GOLD = "ROSE_GOLD",
  PLATINUM = "PLATINUM",
  TITANIUM = "TITANIUM",
  CERAMIC = "CERAMIC",
}

export enum ProductMovement {
  AUTOMATIC = "AUTOMATIC",
  MANUAL = "MANUAL",
  QUARTZ = "QUARTZ",
}

export function getDifficulty() {
  return "⭐".repeat(this.difficulty);
}

export function getRanks() {
  let s = "";
  if (this.ranks[0]) {
    s += "LR ";
  }
  if (this.ranks[1]) {
    s += "HR ";
  }
  if (this.ranks[2]) {
    s += "MR";
  }
  if (s === "") {
    s = "None";
  }

  return s;
}

export function getTemperature() {
  let s = "";
  switch (this.temperature) {
    case 0:
      s = "Frostbite";
      break;
    case 1:
      s = "Temperate climate";
      break;
    case 2:
      s = "Scorching";
      break;
    default:
      s = "None";
      break;
  }

  return s;
}

export function getMinSize(){
  if (this.minSize) return this.minSize.toString();
        else return "N/A";
}
export function getMaxSize() {
        if (this.maxSize) return this.maxSize.toString();
        else return "N/A";
}
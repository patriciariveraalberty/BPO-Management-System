const Storage = {
  key:"bpo-handoff-data-v1",
  load(){
    try {
      const saved=localStorage.getItem(this.key);
      return saved ? JSON.parse(saved) : structuredClone(INITIAL_DATA);
    } catch(error) {
      console.error("Could not load demonstration data",error);
      return structuredClone(INITIAL_DATA);
    }
  },
  save(data){
    try {
      localStorage.setItem(this.key,JSON.stringify(data));
      return true;
    } catch(error){
      console.error("Could not save demonstration data",error);
      return false;
    }
  },
  reset(){
    localStorage.removeItem(this.key);
  }
};

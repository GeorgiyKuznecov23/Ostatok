const failures = new Set<string>();
export const favoriteDemoService = {
  failNext(id: string) { failures.add(id); },
  async set(id: string, _next: boolean) {
    const fail = failures.delete(id);
    await new Promise(resolve => setTimeout(resolve, 700));
    if (fail) throw new Error('Учебный отказ');
  },
};

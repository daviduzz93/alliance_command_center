/* Read one alliance's history in stable pages. A failed page invalidates the
   whole result, so an incomplete event never passes for a complete one. */
(() => {
  const pageSize = 500;
  window.ACCReadHistory = async function (client, allianceId, table, fields, order, active, filter = q => q) {
    const data = [];
    let total;
    try {
      while (active()) {
        const offset = data.length;
        let query = filter(client.from(table)
          .select(fields, offset ? {} : {count:'exact'})
          .eq('alliance_id', allianceId));
        for (const column of order) query = query.order(column, {ascending:false});
        const page = await query.range(offset, offset + pageSize - 1);
        if (!active()) throw new Error('Obsolete history request');
        if (page.error) throw page.error;
        if (!offset) total = page.count;
        if (!Array.isArray(page.data)) throw new Error('Invalid history response');
        data.push(...page.data);
        if (total == null ? page.data.length < pageSize : data.length === total) {
          return {data, error:null};
        }
        if (!page.data.length || (total != null && data.length > total)) throw new Error('History changed during loading');
      }
      throw new Error('Obsolete history request');
    } catch (error) {
      return {data:null, error};
    }
  };
})();

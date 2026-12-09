// Prior authorization helper (work in progress)
export function checkPA(p: any, services: any[], payer: any) {
  let result: any = {};
  let needs = false;
  for (let i = 0; i < services.length; i++) {
    if (services[i].code == '99213' || services[i].code == '99214' || services[i].code == '99215') {
      needs = false;
    } else if (services[i].code == '27447' || services[i].code == '27130') {
      needs = true;
    } else if (services[i].code == '70553' || services[i].code == '72148') {
      if (payer.id == 'bcbs' || payer.id == 'aetna') {
        needs = true;
      } else {
        needs = false;
      }
    } else {
      needs = true;
    }
    if (needs) {
      result[services[i].code] = { status: 'required', days: payer.id == 'bcbs' ? 14 : payer.id == 'aetna' ? 14 : 30 };
    }
  }
  if (p.age > 65) {
    for (const k in result) {
      result[k].days = result[k].days - 5;
    }
  }
  return result;
}

export function getPAStatus(r: any) {
  if (r.outcome == 'complete' && r.disposition == 'Granted') return 'approved';
  if (r.outcome == 'complete' && r.disposition == 'Denied') return 'denied';
  if (r.outcome == 'queued') return 'pending';
  if (r.outcome == 'error') return 'error';
  return 'unknown';
}

export function daysUntilDue(r: any) {
  const created = new Date(r.created);
  const now = new Date();
  const diff = now.getTime() - created.getTime();
  return Math.floor(diff / 86400000) - r.days;
}

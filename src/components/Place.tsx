/** A name with its little icon, as a link when there is one */
export function Place({ place, icon, link }: { place: string; icon: string; link?: string }) {
  const inside = <><img src={icon} alt="" width={18} height={18} />{place}</>
  return link ? <a className="place" href={link}>{inside}</a> : <span className="place">{inside}</span>
}

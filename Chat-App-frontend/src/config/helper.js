export  function timeAgo(timestamp) {
  const now = new Date();
  const messageDate = new Date(timestamp);
  const secondsPast = (now.getTime() - messageDate.getTime()) / 1000;           
    if (secondsPast < 60) {
        return `${parseInt(secondsPast)}s ago`;
    }
    if (secondsPast < 3600) {
        return `${parseInt(secondsPast / 60)}m ago`;
    }
    if (secondsPast <= 86400) {
        return `${parseInt(secondsPast / 3600)}h ago`;
    }
    if (secondsPast > 86400) {
        const day = messageDate.getDate();
        const month = messageDate
            .toDateString()
            .match(/ [a-zA-Z]*/)[0]
            .replace(" ", "");
        const year =
            messageDate.getFullYear() === now.getFullYear()
                ? ""
                : " " + messageDate.getFullYear();
        return day + " " + month + year;
    }   
}

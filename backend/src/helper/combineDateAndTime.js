function combineDateAndTime(timeString) {

    if (!timeString) {
        return null; // You can adjust this based on your requirements
    }

    let today = new Date();
    let [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours < 12) {
        hours += 12;
    } else if (modifier === 'AM' && hours === 12) {
        hours = 0;
    }
    today.setHours(hours, minutes, 0, 0);
    today.setHours(today.getHours() + 5);    
    today.setMinutes(today.getMinutes() + 30); 

    return today;
}

module.exports = {
    combineDateAndTime
}

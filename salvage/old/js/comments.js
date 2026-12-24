function comments(){
	/**
	* Insert new comment and return HTML
	*
	* @return	string	HTML string
	*/
	this.write = function(message, id){
		$.ajax({
			type:		"POST",
			cache: 		false,
			url: 		"comment/write",
			dataType:	"json",
			data:		{
				message:	message,
				id:			id
			},
			success: 	function(data, status, xml){

			},
			error:		function(jqxhr, textstatus){

			}
		});
	}
}
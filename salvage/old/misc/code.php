<?php

//home left column json structure			
echo json_encode(array(
	"username" 		=> $user->username,
	"timestamp" 	=> date('Y-m-d H:i:s T', time()),
	"user_id"		=> $user->uuid,
	"page_link"		=> $user->page_link,
	"first_name"	=> $user->first_name,
	"last_name"		=> $user->last_name,
	"data"			=> "Liked Good Moring by Norah Jones",
	"type"			=> "liked"
));

//home center column json structure
echo json_encode(array(
	"image" => "covers/sinatra.jpg",
	"name"	=> "Fly Me To The Moon",
	"title" => "Frank Sinatra",
	"likes" => "23444123",
	"genre" => "Jazz"
));

//home right column json structure
echo json_encode(array(
	"image" => "covers/norah_jones.jpg",
	"name"	=> "Good Morning",
	"title" => "Norah Jones",
	"likes" => "32131",
	"genre" => "Jazz",
	"id"	=> uniqid(),
	"top_id" => "tracks"
));

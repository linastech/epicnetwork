<?php defined('SYSPATH') or die('No direct script access.');
use phpcassa\Connection\ConnectionPool;
use phpcassa\SystemManager;
use phpcassa\ColumnFamily;
use phpcassa\ColumnSlice;
use phpcassa\Schema\StrategyClass;
use phpcassa\Index\IndexExpression;
use phpcassa\Index\IndexClause;
use phpcassa\UUID;
use phpcassa\SuperColumnFamily;
use phpcassa\CassandraUtil;

class Controller_Test extends Controller{

	public function action_index(){
	return;

		for ($i=9017; $i < 900000; $i++) { 
			$id = (string) microtime(true);

			$data[$id] = '{"author_id":"e6a76f00-78f0-11e2-aacc-fb172bd7dc04","date":"2013-02-24 21:03:24","message":"'.$i.'","reply":null}';
			$counters[$id."-likes"] = 0;
			$counters[$id."-dislikes"] = 0;
			$counters[$id."-replies"] = 0;
			$counters[$id."-spam"] = 0;

			usleep(1);
		}
echo "wtf";
		return;


		//insert comment
		Database::instance()
			->insert("comments", "f348a8a0-7d00-11e2-adb3-b3d8e66e98bc")
			->values($data)
			->execute();

		//insert counters
		Database::instance()
			->insert("counters", "f348a8a0-7d00-11e2-adb3-b3d8e66e98bc")
			->values($counters)
			->execute();


		$c = Database::instance()->count()->from("comments", "f348a8a0-7d00-11e2-adb3-b3d8e66e98bc")->execute();

		echo $c."<br />";
		echo count($data);

		return;

			$sig = md5("3450176api_id=2.0uqElFWsoIiN9B2rV0wO9");

		$string = 
		"
			http://api.vk.com/api.php
				?v=2.0
				&api_id=3450176
				&format=json
				&sid=10180116c4fd93480439bca47d636d6dd75fac30b851d4312e82ec3523
				&sig=".$sig."
				&q=metallica
				&test_mode=1
		";

//http://api.vkontakte.ru/oauth/authorize?client_id=3447799&scope=1032&redirect_uri=http://82.135.154.152/test/&response_type=code

$string = "http://api.vkontakte.ru/api.php
	?v=3.0&
	api_id=1901988&
	method=getProfiles&
	format=json&
	rnd=343&
	uids=100172&
	fields=photo%2Csex&
	sid=10180116c4fd93480439bca47d636d6dd75fac30b851d4312e82ec3523&
	sig=5be698cf7fa09d30f58b941a4aea0e9b
";
		

//		http://api.vkontakte.ru/api.php?v=3.0&api_id=1901988&method=getProfiles&format=json&rnd=343&uids=100172&fields=photo%2Csex&sid=10180116c4fd93480439bca47d636d6dd75fac30b851d4312e82ec3523&sig=5be698cf7fa09d30f58b941a4aea0e9b

		$string = preg_replace('/\s+/', '', $string);

		$data = json_decode(file_get_contents("http://api.vkontakte.ru/api.php?v=3.0&api_id=1901988&method=getProfiles&format=json&rnd=343&uids=100172&fields=photo%2Csex&sid=10180116c4fd93480439bca47d636d6dd75fac30b851d4312e82ec3523&sig=5be698cf7fa09d30f58b941a4aea0e9b&test_mode=1"), true);

		echo "<pre>";
		print_r($data);

return;

		$configs = Kohana::$config->load("server")->as_array();

		// Start a connection pool, create our ColumnFamily instance
		$conn = new ConnectionPool("epic_network", array($configs['server']['host']));

		$sys = new SystemManager('127.0.0.1');

		$cf = new ColumnFamily($conn, "users");

		$data = $cf->get_range("","");
		$users = array();

		foreach ($data as $key => $value) {
			Database::instance()
				->insert("users", $key)
				->values(
					array(
						"settings_header_selected"  => "tracks",
						"settings_header_top"  		=> "memes",
					)
				)
				->execute();
		}

return;
		$category = "indie";

		$page = phpQuery::newDocumentFileHTML("http://www.last.fm/music/+free-music-downloads/".$category."?page=1");


		$list = pq("#freeTracks li");

		$tags_data = pq(".similarTags a");
		$tags = array();

		foreach ($tags_data as $key => $value)
			$tags[] = pq($value)->text();

		foreach ($list as $values) {

			$id 		= Db::uuid(true);
			$user_id	= $users[ rand(0, 99)];
			$track		= pq(".lfmFreeDownloadButton", $values)->attr("href");
			$name		= pq(".trackArtist", $values)->text();
			$title		= pq(".trackTitle", $values)->text();
			$link		= pq(".trackArtist", $values)->attr("href");

			$artist_page = phpQuery::newDocumentFileHTML("http://www.last.fm".$link);
			
			$artist_picture = pq(".hero-image img", $artist_page)->attr("src");
			
			$original = "covers/".Helper::uuid1().".jpg";
			$thumb = "covers/".Helper::uuid1()."_thumb.jpg";
			$track_path = "tracks/".Helper::uuid1().".mp3";
			$wave_path = "sound_waves/".Helper::uuid1().".png";



			file_put_contents("temp/test.jpg", file_get_contents($artist_picture));
			file_put_contents($track_path, file_get_contents($track));

			$image = Image::factory("temp/test.jpg");


			//resize and save original image
			$image->resize(800, null)->save($original, 100);
			//create thumb
			$image->resize(200, null)->sharpen(5)->save($thumb, 90);

			Wave::instance()
				->input_file("temp/test.mp3", false)
				->generate_wave(960, 110)	
				->save($wave_path);

			$track_data = Id3::instance()->load_file($track_path);
			

			$data = array(
				"title"			=> $title,
				"artists"		=> $name,
				"title_short"	=> $title,
				"description"	=> "This song has been brought to you by ".$name,
				"tags"			=> json_encode($tags),
				"category"		=> $category,
				"download"		=> true,
				"privacy"		=> "public",
				"track_path"	=> $track_path,
				"path"			=> $original,
				"path_thumb"	=> $thumb,
				"author_id"		=> $user_id,
				"length"		=> $track_data->get_length(),
				"rating"		=> 5,
				"date"			=> date("Y-m-d H:i:s"),
				"day"			=> date("Y-m-d"),
				"wave_path"		=> $wave_path
			);


			//insert meme data
			Database::instance()->insert("tracks", $id)->values($data)->execute();


			Database::instance()->insert("index", "tracks")->values(
				array(
					array(
						Db::uuid(),
						$id
					)	
				)
			)->execute(true);

			$data = array(
				array(
					array(
						Db::uuid(),
						"public",	//post privacy settings
						"tracks",	//table in where data is contained
						"*",		//columns to select from that table
						$id,		//row to select from
						"track_upload",	//section id used when rendering html
						$user_id 	//author id
					),
					$id
				)
			);

			//update board
			Database::instance()
				->multi_insert(
					"user_data",
					array(
						array(
							array($user_id, "board"),
							$data
						),
						array(
							array($user_id, "track_upload"),
							$data
						)
					)
				)
				->values($data)
				->execute(true);


			//insert counters
			Database::instance()
				->insert("counters", $id)
				->values(array(
					"views"		=> 0,
					"likes"		=> 0,
					"dislikes"	=> 0,
					"favorites"=> 0,
					"comments"	=> 0,
					"downloads"	=> 0,
					"plays"		=> 0
				))
				->execute();

		}



return;


		$configs = Kohana::$config->load("server")->as_array();

		// Start a connection pool, create our ColumnFamily instance
		$conn = new ConnectionPool("epic_network", array($configs['server']['host']));

		$sys = new SystemManager('127.0.0.1');

		$cf = new ColumnFamily($conn, "users");

		// Make it easier to work with non-scalar types
		//$cf->insert_format = ColumnFamily::ARRAY_FORMAT;
		//$cf->return_format = ColumnFamily::ARRAY_FORMAT;

		//$slice 			= new ColumnSlice("", "", 10, false);
		//$index_exp		= new IndexExpression("day", "2013-02-22");
		//$index_clause 	= new IndexClause(array($index_exp), "", 600);



		return;
		echo '<base href="'.URL::base(TRUE).'" target="_self" />';
		$session = Session::instance();
		$user = Auth::instance()->get_user();



		//$uuid = UUID::import('7b06a930-5d7c-11e2-9f57-cbbc7f84e282');



		$slice = new ColumnSlice(array("a"), array("z"), 100);

		$data = $cf->get("artists_list", $slice);

		foreach ($data as $key => $value) {
			echo $value[1]."<br />";
			echo '<img src="'.$value[0][2].'"/><br /><hr/>';
		}
		//echo "<pre>";
		//print_r($data);

		//echo "<pre>";
		//print_r($data);




		//$data = $cf->get(array($user->uuid, "board"));
//		$data = Database::instance()->select(array("*"))->from("user_data", array($user->uuid, "board"))->execute(true);



		return;

/*
CREATE COLUMN FAMILY user_data
WITH comparator = 'CompositeType(TimeUUIDType,UTF8Type,UTF8Type,UTF8Type,LongType,UTF8Type)'
AND key_validation_class = UTF8Type;
*/

	}
}
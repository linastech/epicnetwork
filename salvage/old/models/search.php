<?php defined('SYSPATH') or die('No direct script access.');

class Model_Search extends Model{
	
	/*
	* Search in specified Table
	*/
	public function search_users($table, $keyword, $results = 5){
		if(strlen($keyword) === 0) return;
		$keyword = strtolower($keyword);
		
		$row = $keyword{0};
		
		$data = Database::instance()
					->select(array("*"))
					->from($table, $row)
					->slice($row, "", $results * 2)
					->execute();
					
		return $this->generate_html($data);
	}
	
	/*
	* Search for memes categorys
	* @memes_categorys => table
	* @keyword
	* @search_count, default 5
	* @retun HTML string
	*/
	public function search_from($row, $keyword, $search_count = 5){
		$data = Database::instance()
				->select(array("*"))
				->from("search_data", $row)
				->slice($keyword, "", $search_count, false)
				->execute();
		
		return $this->generate_html($data, false);
	}
	
	/*
	* Global search for many various data
	* Data is stored in wide rows, each rows contains specific data, for example we have:
	* `usernames`, `emails`, `songs`... so we slice 5 or more columns from each row and then we can parse that data with php
	* Note that we search for the newest records!
	* Search in `search_data` Table
	* @search_count how many records we need to retrieve, default 5
	* @keyword string
	* @return HTML string
	*/
	public function global_search($keyword = "", $search_count = 5){
		$data = [];
		//fetch data
		$temp_data = Database::instance()
				->select(array("*"))
				->from("search_data", array( //these ar the rows
					"usernames"
				))
				->slice("", "", $search_count, true)
				->execute();
			
		//TODO Some kind of ordering, like users go first and such
		
		//foreach row
		foreach($temp_data as $row => $value){
			$data[] = $value;
		}

		//Generate HTML
		return $this->generate_html_from_json(isset($data[0]));
	}
	
	/*
	* Generate HTML
	* @data array
	* @link if set to false do not include link in <a>
	* @return HTML string
	*/
	public function generate_html($data, $link = true){
		//if nothing was found
		if(!$data) return "<li class='not_found'>Not found</li>";
		
		$list = "";
		
		foreach($data as $key => $value){
			$list .= '<li><a href="'. ($link ? $value : '#'.$value) .'"> '.$value.' </a></li>';
		}
		
		return $list;
	}	
	
	/*
	* Generate HTML from JSON string, mainly used for global search
	* @data array
	* @return HTML string
	*/
	public function generate_html_from_json($data){
		//if nothing was found
		if(!$data) return false;
		
		$list = "";
		
		foreach($data as $key => $value){
			//decode json
			$value = json_decode($value, true);
			
			$list .= '<li><a href="'.$value['link'].'"> '.$value['text'].' </a></li>';
		}
		
		return $list;
	}
}
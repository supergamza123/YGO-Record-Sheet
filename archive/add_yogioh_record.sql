CREATE DATABASE yugioh DEFAULT CHARACTER SET utf8mb4;
USE yugioh;

CREATE TABLE duel_record (
    duel_id 	INT AUTO_INCREMENT 	PRIMARY KEY,-- 듀얼 아이디(자동임)
    player_name 	VARCHAR(20) 		NOT NULL,	-- 플레이어명
    my_deck 	VARCHAR(30) 		NOT NULL,	-- 내 덱
	rival_deck 	VARCHAR(30) 		NOT NULL,	-- 상대 덱
    coin_toss 	ENUM('앞면','뒷면') 		NOT NULL,	-- 코인토스
    first_turn 	ENUM('선공','후공') 		NOT NULL,	-- 선/후공
    duel_result ENUM('승리','무승부','패배') 	NOT NULL,	-- 승//패
    excuse 		VARCHAR(100)			-- 변명
);
desc duel_record;
drop table duel_record;

insert into duel_record(player_name, my_deck, rival_deck, coin_toss, first_turn, duel_result, excuse)
values('', '', '', '', '', '', '');

select * from duel_record;

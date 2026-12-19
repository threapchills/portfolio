# Seven Serpents teaser: edit decision list. (name, source, in, dur, extras)
S='/mnt/user-data/uploads/portfolio/portfolio/SevenSerpents/'
R1,R2,R3,R4,R6,R7,FG=[S+n for n in ['clip1-for-reel.mp4','clip1-for-reel2.mp4','clip1-for-reel3.mp4','clip1-for-reel4.mp4','clip1-for-reel6.mp4','clip1-for-reel7.mp4','isle_falcon_flyer_glide.mp4']]
SCENES=[
 # cut on a 0.6 s beat (100 bpm) so the score can land on every cut
 ('a_snow',   R6, 19.0, 3.0, dict(push=0.05, fadein=1.0)),
 ('b_swamp',  R3,  3.0, 1.8, dict(push=0.03)),
 ('c_stilts', R3, 21.0, 2.4, dict(push=0.03)),
 ('d_isle',   FG,  2.2, 2.4, dict(flash=0.25)),
 ('e_meadow', R4,  3.0, 1.8, dict()),
 ('f_army',   R1,  9.0, 1.8, dict(push=0.04)),
 ('g_axe',    R1, 13.3, 0.6, dict()),
 ('h_giant',  R1, 17.2, 0.6, dict(push=0.06)),
 ('i_omen',   R2,  6.5, 2.4, dict(push=0.05, fadeout=0.35)),
 ('j1_arrive',R7,  1.3, 1.8, dict(flash=0.3, shift=110)),
 ('j2_land',  R7,  5.5, 1.2, dict(shake=1, shift=70)),
 ('j3_under', R7,  9.2, 1.2, dict(shake=1)),
 ('j4_tower', R7, 13.0, 1.2, dict(push=0.06)),
 ('j5_roar',  R7, 17.0, 0.6, dict(push=0.12)),
 ('j7_face',  R7, 23.0, 0.6, dict(push=0.06)),   # the flyer clips through the dragon before 22.9 and in 19.6-20.8
]
